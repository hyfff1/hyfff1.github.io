const request = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Factor data request failed: ${response.status}`);
  return response.json();
};

function valid(data) {
  return data && typeof data.updated === 'string' && Array.isArray(data.scores) && Array.isArray(data.nav)
    && data.scores.every((item) => typeof item.ticker === 'string' && Number.isFinite(Number(item.score)))
    && data.nav.every((item) => Number.isFinite(Number(item.portfolio)) && Number.isFinite(Number(item.voo)));
}

async function fetchConfiguredReport() {
  const source = await request('/data/factor-source.json');
  if (typeof source.remote !== 'string' || !source.remote) throw new Error('No live factor report is configured');
  return request(source.remote);
}

export async function loadFactorData(
  remoteFetch = fetchConfiguredReport,
  sampleFetch = () => request('/data/factor-sample.json'),
) {
  try {
    const data = await remoteFetch();
    if (!valid(data)) throw new Error('Factor summary has an unsupported schema');
    return { data, isSample: false };
  } catch {
    const data = await sampleFetch();
    if (!valid(data)) throw new Error('Sample factor data is invalid');
    return { data, isSample: true };
  }
}
