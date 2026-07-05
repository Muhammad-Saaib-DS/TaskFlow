import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Guard: don't fetch if there's no url
    if (!url) return;

    let isCancelled = false; // prevents state updates if component unmounts mid-fetch

    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const response = await axiosInstance.get(url);
        if (!isCancelled) {
          setData(response.data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.response?.data?.message || 'Something went wrong.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    // Cleanup: runs if `url` changes again or component unmounts
    return () => {
      isCancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}

export default useFetch;