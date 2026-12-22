import "./SIPCalculator.css";
import React, { useEffect, useRef, useState } from "react";
import { trackEvent } from "../utils/analytics";

function SIPCalculator() {

  const [monthly, setMonthly] = useState(1000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(5);
  const didInteractRef = useRef(false);

  useEffect(() => {
    if (!didInteractRef.current) {
      didInteractRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      trackEvent("sip_calculated", { page: "SIP Calculator" });
    }, 800);
    return () => clearTimeout(timer);
  }, [monthly, rate, years]);

  const months = years * 12;
  const monthlyRate = rate / 12 / 100;

  const invested = monthly * months;

  const futureValue =
    monthlyRate === 0
      ? invested
      : monthly *
        ((Math.pow(1 + monthlyRate, months) - 1) /
        monthlyRate) *
        (1 + monthlyRate);

  const returns = futureValue - invested;

  const format = (value) =>
    "₹" + Math.round(value).toLocaleString("en-IN");

  return (

    <div className="sip-container">

      <h1>SIP Investment Calculator</h1>

      <p>Plan your financial future with EquityNest.</p>

      <div className="sip-inputs">

        <label>Monthly Investment (₹)</label>

        <input
          type="number"
          min="0"
          value={monthly}
          onChange={(e) =>
            setMonthly(Math.max(0, Number(e.target.value)))
          }
        />

        <label>Expected Annual Return (%)</label>

        <input
          type="number"
          min="0"
          value={rate}
          onChange={(e) =>
            setRate(Math.max(0, Number(e.target.value)))
          }
        />

        <label>Investment Duration (Years)</label>

        <input
          type="number"
          min="1"
          value={years}
          onChange={(e) =>
            setYears(Math.max(1, Number(e.target.value)))
          }
        />

      </div>

      <div className="sip-results">

        <div>
          <h3>Invested Amount</h3>
          <h2>{format(invested)}</h2>
        </div>

        <div>
          <h3>Estimated Returns</h3>
          <h2>{format(returns)}</h2>
        </div>

        <div>
          <h3>Future Value</h3>
          <h1>{format(futureValue)}</h1>
        </div>

      </div>

      <p className="sip-disclaimer">
        Returns are estimates based on an assumed rate.
        Actual market returns are not guaranteed.
      </p>

    </div>

  );
}

export default SIPCalculator;