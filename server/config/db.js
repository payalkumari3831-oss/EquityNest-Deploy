
import dns from "node:dns";
import mongoose from "mongoose";

try {
  // Prefer public resolvers so Windows c-ares SRV lookups for Atlas don't stall
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Ignore if DNS server override is restricted in current environment
}

const DNS_DOH_ENDPOINTS = [
  (name, type) => `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
  (name, type) => `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`
];

const queryDnsOverHttps = async (name, type) => {
  let lastError;

  for (const buildUrl of DNS_DOH_ENDPOINTS) {
    try {
      const response = await fetch(buildUrl(name, type), {
        headers: { Accept: "application/dns-json" }
      });
      if (!response.ok) {
        throw new Error(`DoH HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.Status !== 0) {
        throw new Error(`DoH DNS status ${data.Status}`);
      }
      return data.Answer || [];
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("DNS-over-HTTPS lookup failed");
};

const parseTxtParams = (txtAnswers) => {
  const params = new URLSearchParams();

  for (const answer of txtAnswers) {
    const cleaned = String(answer.data || "")
      .replace(/^"|"$/g, "")
      .replace(/"\s+"/g, "");

    const parsed = new URLSearchParams(cleaned);
    for (const [key, value] of parsed.entries()) {
      params.set(key, value);
    }
  }

  return params;
};

const resolveSrvToStandardUri = async (srvUri) => {
  const parsed = new URL(srvUri);
  const host = parsed.hostname;

  const [srvAnswers, txtAnswers] = await Promise.all([
    queryDnsOverHttps(`_mongodb._tcp.${host}`, "SRV"),
    queryDnsOverHttps(host, "TXT").catch(() => [])
  ]);

  const hosts = srvAnswers
    .map((record) => {
      const parts = String(record.data || "").trim().split(/\s+/);
      if (parts.length < 4) return null;
      const port = parts[2];
      const target = parts[3].replace(/\.$/, "");
      return `${target}:${port}`;
    })
    .filter(Boolean);

  if (hosts.length === 0) {
    throw new Error(`No MongoDB SRV records resolved for ${host}`);
  }

  const mergedParams = parseTxtParams(txtAnswers);
  for (const [key, value] of parsed.searchParams.entries()) {
    mergedParams.set(key, value);
  }

  if (!mergedParams.has("tls") && !mergedParams.has("ssl")) {
    mergedParams.set("tls", "true");
  }

  const auth = parsed.username
    ? `${parsed.username}${parsed.password ? `:${parsed.password}` : ""}@`
    : "";
  const pathname = parsed.pathname || "/";
  const queryString = mergedParams.toString();

  return `mongodb://${auth}${hosts.join(",")}${pathname}${queryString ? `?${queryString}` : ""}`;
};

const isSrvDnsError = (error) => {
  const message = error?.message || "";
  return (
    message.includes("querySrv") ||
    message.includes("queryTxt") ||
    ["ECONNREFUSED", "ETIMEOUT", "ESERVFAIL", "ENOTFOUND"].includes(error?.code)
  );
};

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    // Check whether MongoDB URI exists
    if (!mongoURI) {
      throw new Error("MONGO_URI is missing in server/.env file");
    }

    // Validate MongoDB URI format
    if (
      !mongoURI.startsWith("mongodb+srv://") &&
      !mongoURI.startsWith("mongodb://")
    ) {
      throw new Error("MONGO_URI has an incorrect format");
    }

    // Connect to MongoDB (fall back to DoH SRV->standard resolution if local c-ares SRV fails)
    try {
      await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 8000
      });
    } catch (primaryError) {
      if (mongoURI.startsWith("mongodb+srv://") && isSrvDnsError(primaryError)) {
        console.warn(
          "SRV DNS lookup failed in Node c-ares; resolving Atlas hosts via DNS-over-HTTPS..."
        );
        const standardURI = await resolveSrvToStandardUri(mongoURI);
        await mongoose.connect(standardURI, {
          serverSelectionTimeoutMS: 8000
        });
      } else {
        throw primaryError;
      }
    }

    console.log("MongoDB Connected Successfully!");
    console.log("Database Name:", mongoose.connection.name);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;