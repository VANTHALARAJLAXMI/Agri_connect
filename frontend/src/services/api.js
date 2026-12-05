const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000';

export async function getJson(path) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`);
  } catch (error) {
    throw new Error('Cannot reach the AgriConnect backend.');
  }

  if (!response.ok) {
    throw new Error(`Backend request failed (${response.status}).`);
  }

  return response.json();
}
