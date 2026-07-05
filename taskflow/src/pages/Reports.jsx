import useFetch from '../hooks/useFetch';

function Reports() {
  const { data, loading, error } = useFetch('/products?limit=5');

  return (
    <div>
      <h2>Reports</h2>

      {loading && <p>Loading report data...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {data && (
        <ul>
          {data.products.map((product) => (
            <li key={product.id}>
              {product.title} — ${product.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Reports;