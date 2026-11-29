import { useState } from 'react';
import './AssetAllocation.css';

function AssetAllocation() {

  const [assets, setAssets] = useState([
    { name: 'Stocks', percentage: 40, className: 'stocks' },
    { name: 'Mutual Funds', percentage: 30, className: 'mutual' },
    { name: 'Gold', percentage: 15, className: 'gold' },
    { name: 'Bonds', percentage: 10, className: 'bonds' },
    { name: 'Cash', percentage: 5, className: 'cash' }
  ]);

  const [selectedAsset, setSelectedAsset] = useState(null);

  const total = assets.reduce(
    (sum, asset) => sum + asset.percentage,
    0
  );

  const gradient = assets.reduce((result, asset, index) => {
    const colors = {
      stocks: '#7950ed',
      mutual: '#36a2eb',
      gold: '#f5b942',
      bonds: '#36b37e',
      cash: '#ef6b73'
    };

    const previous = assets
      .slice(0, index)
      .reduce((sum, item) => sum + item.percentage, 0);

    return [
      ...result,
      `${colors[asset.className]} ${previous}% ${previous + asset.percentage}%`
    ];
  }, []).join(', ');

  const updateAsset = (index, value) => {
    const updatedAssets = [...assets];
    updatedAssets[index].percentage = Math.max(
      0,
      Math.min(100, Number(value))
    );

    setAssets(updatedAssets);
  };

  return (
    <section className="allocation-card">

      <div className="allocation-header">
        <div>
          <h2>Asset Allocation</h2>
          <p>Your investment distribution</p>
        </div>
      </div>

      <div className="allocation-content">

        <div
          className="donut-chart"
          style={{
            background: `conic-gradient(${gradient})`
          }}
        >
          <div className="donut-center">
            <h3>{total}%</h3>
            <p>Investments</p>
          </div>
        </div>

        <div className="allocation-legend">

          {assets.map((asset, index) => (

            <div
              className="legend-item"
              key={asset.name}
              onClick={() => setSelectedAsset(
                selectedAsset === index ? null : index
              )}
              style={{ cursor: 'pointer' }}
            >

              <span className={`legend-color ${asset.className}`}></span>

              <p>{asset.name}</p>

              <strong>{asset.percentage}%</strong>

            </div>

          ))}

        </div>

      </div>

      {selectedAsset !== null && (
        <div style={{ marginTop: '15px' }}>
          <label>
            Adjust {assets[selectedAsset].name} allocation:
          </label>

          <input
            type="range"
            min="0"
            max="100"
            value={assets[selectedAsset].percentage}
            onChange={(e) =>
              updateAsset(selectedAsset, e.target.value)
            }
          />

          <p>{assets[selectedAsset].percentage}%</p>

          <button onClick={() => setSelectedAsset(null)}>
            Done
          </button>
        </div>
      )}

      {total !== 100 && (
        <p style={{ color: '#ef6b73', fontSize: '13px' }}>
          Allocation currently totals {total}%. Adjust values to make it 100%.
        </p>
      )}

    </section>
  );
}

export default AssetAllocation;