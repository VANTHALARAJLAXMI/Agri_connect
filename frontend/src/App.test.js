import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

let originalGeolocationDescriptor;
let originalSpeechApiDescriptors;

function renderAt(path = '/') {
  window.history.pushState({}, '', path);
  return render(<App />);
}

beforeEach(() => {
  originalGeolocationDescriptor = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
  originalSpeechApiDescriptors = ['SpeechRecognition', 'webkitSpeechRecognition', 'SpeechSynthesisUtterance', 'speechSynthesis']
    .map((key) => [key, Object.getOwnPropertyDescriptor(window, key)]);
  localStorage.clear();
  sessionStorage.clear();
  URL.createObjectURL = jest.fn(() => 'blob:product-photo-preview');
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({
      products: [{
        _id: 'product-1',
        name: 'Fresh tomatoes',
        category: 'Vegetables',
        price: 35,
        unit: 'kg',
        seller: { name: 'Farmer' }
      }]
    })
  });
});

afterEach(() => {
  jest.restoreAllMocks();
  delete URL.createObjectURL;
  if (originalGeolocationDescriptor) {
    Object.defineProperty(navigator, 'geolocation', originalGeolocationDescriptor);
  } else {
    delete navigator.geolocation;
  }
  originalSpeechApiDescriptors.forEach(([key, descriptor]) => {
    if (descriptor) {
      Object.defineProperty(window, key, descriptor);
    } else {
      delete window[key];
    }
  });
  originalSpeechApiDescriptors = undefined;
  originalGeolocationDescriptor = undefined;
});

test('service links open their own pages', async () => {
  renderAt('/services');

  expect(screen.getByRole('heading', { name: /Choose a service/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: /Weather Updates/ }));

  expect(await screen.findByRole('heading', { name: 'Weather for your location' })).toBeInTheDocument();
});

test('weather page searches for a typed place and loads weather for the selected match', async () => {
  const place = {
    id: 'test-town',
    name: 'Test Town',
    admin1: 'Test District',
    admin2: '',
    country: 'India',
    latitude: 12.34,
    longitude: 56.78
  };
  global.fetch.mockImplementation((url) => {
    const data = url.includes('/api/weather/locations')
      ? { success: true, locations: [place] }
      : url.includes('/api/weather?')
        ? {
          currentWeather: {
            temperature_2m: 24.6,
            relative_humidity_2m: 71,
            wind_speed_10m: 6.4,
            weather_code: 0
          },
          currentUnits: {
            temperature_2m: '°C',
            relative_humidity_2m: '%',
            wind_speed_10m: 'km/h'
          },
          forecast: null
        }
        : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/weather');
  fireEvent.change(screen.getByRole('searchbox', { name: 'Location' }), {
    target: { value: 'Test Town' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Find location' }));

  fireEvent.click(await screen.findByRole('button', { name: /Test Town.*Test District.*India/ }));

  expect(await screen.findByText('24.6 °C')).toBeInTheDocument();
  expect(screen.getByText('Clear sky')).toBeInTheDocument();
  expect(screen.getByText('Test Town, Test District, India')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/api/weather?latitude=12.34&longitude=56.78'),
    expect.objectContaining({ credentials: 'include' })
  );
});

test('public home navigation does not show farmer dashboard tools', () => {
  renderAt('/');

  expect(screen.queryByRole('link', { name: /Market prices/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Schemes/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Advisories/i })).not.toBeInTheDocument();
});

test('farmer market and advisory services are not listed on the public services page', () => {
  renderAt('/services');

  expect(screen.queryByRole('link', { name: /Market Prices/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Agricultural Advisories/i })).not.toBeInTheDocument();
});

test('farmer dashboard retains its business tools and merged crop, weather, and AI tools', () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const data = url.endsWith('/api/orders')
      ? { orders: [] }
      : url.endsWith('/api/orders/earnings')
        ? { totalEarnings: 0 }
        : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');

  expect(screen.getByRole('link', { name: /Earnings/i })).toHaveAttribute('href', '/earnings');
  expect(screen.getByRole('link', { name: /Weather Updates/i })).toHaveAttribute('href', '/weather');
  expect(screen.getByRole('link', { name: /Crop Recommendations/i })).toHaveAttribute('href', '/crop-recommendation');
  expect(screen.getByRole('link', { name: /Disease Detection/i })).toHaveAttribute('href', '/disease-detection');
  expect(screen.getByRole('link', { name: /AI Farming Assistant/i })).toHaveAttribute('href', '/ai-assistant');
  expect(screen.getAllByRole('link', { name: /Crop Market Prices/i })
    .every((link) => link.getAttribute('href') === '/market')).toBe(true);
  expect(screen.getAllByRole('link', { name: /Government Schemes/i })
    .every((link) => link.getAttribute('href') === '/schemes')).toBe(true);
  expect(screen.getByRole('link', { name: /Agricultural Advisories/i })).toHaveAttribute('href', '/advisories');
  expect(screen.getByRole('link', { name: /Report Crop Issue/i })).toHaveAttribute('href', '/crop-reports');
});

test('farmer AI assistant route displays the merged chatbot page', () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));

  renderAt('/ai-assistant');

  expect(screen.getByRole('heading', { name: /AgriConnect AI Assistant/ })).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/Ask in Telugu or English/)).toBeInTheDocument();
});

test('farmer dashboard sends the logged-in user ID to the chat API', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const data = url.includes('/api/chat/message')
      ? { success: true, reply: 'Use healthy seed and test the soil.' }
      : url.endsWith('/api/orders')
        ? { orders: [] }
        : url.endsWith('/api/orders/earnings')
          ? { totalEarnings: 0 }
          : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  fireEvent.change(screen.getByRole('textbox', { name: /Your question/i }), {
    target: { value: 'How can I improve my crop yield?' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(await screen.findByText('Use healthy seed and test the soil.')).toBeInTheDocument();
  const chatRequest = global.fetch.mock.calls.find(([url]) => url.includes('/api/chat/message'));
  expect(chatRequest[1]).toMatchObject({
    method: 'POST',
    credentials: 'include'
  });
  expect(chatRequest[1].body).toBeInstanceOf(FormData);
  expect(chatRequest[1].body.get('message')).toBe('How can I improve my crop yield?');
  expect(chatRequest[1].body.get('userId')).toBe('farmer-1');
  expect(JSON.parse(chatRequest[1].body.get('history'))).toEqual([]);
});

test('farmer chatbot previews and submits a leaf photo without requiring a typed prompt', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const data = url.includes('/api/chat/message')
      ? { success: true, reply: 'The leaf has visible spots; confirm the crop and symptoms.' }
      : url.endsWith('/api/orders')
        ? { orders: [] }
        : url.endsWith('/api/orders/earnings')
          ? { totalEarnings: 0 }
          : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  const photo = new File(['leaf image'], 'damaged-leaf.jpg', { type: 'image/jpeg' });
  fireEvent.change(screen.getByLabelText('Upload leaf photo'), {
    target: { files: [photo] }
  });

  expect(screen.getByText('damaged-leaf.jpg')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(await screen.findByText('The leaf has visible spots; confirm the crop and symptoms.'))
    .toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Leaf photo sent for analysis' })).toBeInTheDocument();
  const chatRequest = global.fetch.mock.calls.find(([url]) => url.includes('/api/chat/message'));
  expect(chatRequest[1].body).toBeInstanceOf(FormData);
  expect(chatRequest[1].body.get('image')).toMatchObject({
    name: 'damaged-leaf.jpg',
    type: 'image/jpeg'
  });
  expect(chatRequest[1].body.get('message')).toMatch(/inspect this leaf photo/i);
});

test('farmer chatbot turns voice input into a question and speaks the AI reply', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  let recognition;
  class MockSpeechRecognition {
    constructor() {
      recognition = this;
    }
    start() {
      this.onstart();
    }
    stop() {
      this.onend?.();
    }
  }
  class MockSpeechSynthesisUtterance {
    constructor(text) {
      this.text = text;
    }
  }
  const speechSynthesis = {
    cancel: jest.fn(),
    speak: jest.fn()
  };
  Object.defineProperty(window, 'SpeechRecognition', {
    configurable: true,
    value: MockSpeechRecognition
  });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: MockSpeechSynthesisUtterance
  });
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: speechSynthesis
  });
  global.fetch.mockImplementation((url) => {
    const data = url.includes('/api/chat/message')
      ? { success: true, reply: 'Check the crop and leaf underside for pests.' }
      : url.endsWith('/api/orders')
        ? { orders: [] }
        : url.endsWith('/api/orders/earnings')
          ? { totalEarnings: 0 }
          : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Ask by voice' }));
  expect(screen.getByRole('button', { name: 'Stop voice input' })).toBeInTheDocument();
  act(() => {
    recognition.onresult({
      results: [[{ transcript: 'How do I check for leaf pests?' }]]
    });
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(await screen.findByText('Check the crop and leaf underside for pests.'))
    .toBeInTheDocument();
  const chatRequest = global.fetch.mock.calls.find(([url]) => url.includes('/api/chat/message'));
  expect(chatRequest[1].body.get('message')).toBe('How do I check for leaf pests?');
  expect(speechSynthesis.speak).toHaveBeenCalledWith(
    expect.objectContaining({
      text: 'Check the crop and leaf underside for pests.',
      lang: 'en-IN'
    })
  );
});

test('farmer chatbot clear action removes the current conversation and restores its greeting', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const data = url.includes('/api/chat/message')
      ? { success: true, reply: 'A sample assistant response.' }
      : url.endsWith('/api/orders')
        ? { orders: [] }
        : url.endsWith('/api/orders/earnings')
          ? { totalEarnings: 0 }
          : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  fireEvent.change(screen.getByRole('textbox', { name: /Your question/i }), {
    target: { value: 'Will this conversation be cleared?' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByText('A sample assistant response.')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Clear chat history' }));

  expect(screen.getByText('Hello! Ask me your farming questions in English or Telugu.'))
    .toBeInTheDocument();
  expect(screen.queryByText('A sample assistant response.')).not.toBeInTheDocument();
  expect(screen.queryByText('Will this conversation be cleared?')).not.toBeInTheDocument();
});

test('farmer chatbot displays a useful backend AI configuration error', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const isChatRequest = url.includes('/api/chat/message');
    return Promise.resolve({
      ok: !isChatRequest,
      status: isChatRequest ? 503 : 200,
      json: () => Promise.resolve(isChatRequest
        ? {
          success: false,
          message: 'AI chat is not configured. Set OPENAI_API_KEY in backend/.env.'
        }
        : url.endsWith('/api/orders')
          ? { orders: [] }
          : url.endsWith('/api/orders/earnings')
            ? { totalEarnings: 0 }
            : { products: [] })
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  fireEvent.change(screen.getByRole('textbox', { name: /Your question/i }), {
    target: { value: 'Hi' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(await screen.findByRole('alert'))
    .toHaveTextContent('Set OPENAI_API_KEY in backend/.env.');
});

test('farmer chatbot honors the OpenAI retry delay after a rate limit', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const isChatRequest = url.includes('/api/chat/message');
    return Promise.resolve({
      ok: !isChatRequest,
      status: isChatRequest ? 429 : 200,
      json: () => Promise.resolve(isChatRequest
        ? {
          success: false,
          message: 'The OpenAI rate limit was reached. Wait 7 seconds before retrying.',
          retryAfterSeconds: 7
        }
        : url.endsWith('/api/orders')
          ? { orders: [] }
          : url.endsWith('/api/orders/earnings')
            ? { totalEarnings: 0 }
            : { products: [] })
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  fireEvent.change(screen.getByRole('textbox', { name: /Your question/i }), {
    target: { value: 'Hi' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Wait 7 seconds');
  expect(screen.getByRole('button', { name: 'Retry in 7s' })).toBeDisabled();
});

test('farmer chatbot gives backend and CORS guidance when the connection fails', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    if (url.includes('/api/chat/message')) {
      return Promise.reject(new TypeError('Failed to fetch'));
    }

    const data = url.endsWith('/api/orders')
      ? { orders: [] }
      : url.endsWith('/api/orders/earnings')
        ? { totalEarnings: 0 }
        : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }));
  fireEvent.change(screen.getByRole('textbox', { name: /Your question/i }), {
    target: { value: 'Hi' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    `Cannot reach the AgriConnect backend at http://localhost:5000. Check that it is running and that CLIENT_URL allows ${window.location.origin}.`
  );
});

test('farmer dashboard chatbot opens and closes from its floating control', () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => {
    const data = url.endsWith('/api/orders')
      ? { orders: [] }
      : url.endsWith('/api/orders/earnings')
        ? { totalEarnings: 0 }
        : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  const toggle = screen.getByRole('button', { name: /Open AgriConnect chatbot/i });

  fireEvent.click(toggle);
  expect(screen.getByRole('textbox', { name: /Your question/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Close AgriConnect chatbot/i }))
    .toHaveAttribute('aria-expanded', 'true');

  fireEvent.click(screen.getByRole('button', { name: /Close AgriConnect chatbot/i }));
  expect(screen.queryByRole('textbox', { name: /Your question/i })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Open AgriConnect chatbot/i }))
    .toHaveAttribute('aria-expanded', 'false');
});

test('farmer dashboard loads current weather using browser location', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  const getCurrentPosition = jest.fn((onSuccess) => onSuccess({
    coords: { latitude: 17.75, longitude: 83.25 }
  }));
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: { getCurrentPosition }
  });
  global.fetch.mockImplementation((url) => {
    const data = url.includes('/api/weather?')
      ? {
        currentWeather: {
          temperature_2m: 24.6,
          relative_humidity_2m: 71,
          wind_speed_10m: 6.4
        },
        currentUnits: {
          temperature_2m: '°C',
          relative_humidity_2m: '%',
          wind_speed_10m: 'km/h'
        }
      }
      : url.endsWith('/api/orders')
        ? { orders: [] }
        : url.endsWith('/api/orders/earnings')
          ? { totalEarnings: 0 }
          : { products: [] };
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Use my location/i }));

  expect(await screen.findByText('24.6 °C')).toBeInTheDocument();
  expect(getCurrentPosition).toHaveBeenCalled();
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/api/weather?latitude=17.75&longitude=83.25'),
    expect.objectContaining({ credentials: 'include' })
  );
});

test('farmer dashboard keeps the weather widget visible and reports API failures', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      getCurrentPosition: jest.fn((onSuccess) => onSuccess({
        coords: { latitude: 17.75, longitude: 83.25 }
      }))
    }
  });
  global.fetch.mockImplementation((url) => {
    const isWeatherRequest = url.includes('/api/weather?');
    const data = isWeatherRequest
      ? { message: 'Unable to retrieve weather information' }
      : url.endsWith('/api/orders')
        ? { orders: [] }
        : url.endsWith('/api/orders/earnings')
          ? { totalEarnings: 0 }
          : { products: [] };
    return Promise.resolve({
      ok: !isWeatherRequest,
      status: isWeatherRequest ? 502 : 200,
      json: () => Promise.resolve(data)
    });
  });

  renderAt('/dashboard');
  fireEvent.click(screen.getByRole('button', { name: /Use my location/i }));

  expect(await screen.findByRole('alert'))
    .toHaveTextContent('Unable to retrieve weather information');
  expect(screen.getByRole('heading', { name: /Weather at your location/i })).toBeInTheDocument();
});

test('location directory loads village options for the selected mandal', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'admin-1',
    role: 'admin',
    name: 'Test Admin'
  }));
  const requestedUrls = [];
  global.fetch.mockImplementation((url) => {
    requestedUrls.push(url);
    const requestUrl = new URL(url);
    const level = requestUrl.searchParams.get('level');
    let data = {};
    if (requestUrl.pathname.endsWith('/api/admin/summary')) {
      data = { farmers: 0, buyers: 0, officers: 0, pendingAccounts: 0, products: 0, orders: 0, pendingOrders: 0 };
    } else if (requestUrl.pathname.endsWith('/api/admin/users')) {
      data = { users: [] };
    } else if (requestUrl.pathname.endsWith('/api/admin/products')) {
      data = { products: [] };
    } else if (requestUrl.pathname.endsWith('/api/admin/orders')) {
      data = { orders: [] };
    } else if (requestUrl.pathname.endsWith('/api/admin/content')) {
      data = { crops: [], marketPrices: [], schemes: [] };
    } else if (requestUrl.pathname.endsWith('/api/locations/admin/all')) {
      data = { locations: [] };
    } else if (level === 'state') {
      data = {
        locations: [{
          _id: 'state-1',
          name: 'State One',
          state: 'State One',
          lgdCode: 'test-state-code'
        }]
      };
    } else if (level === 'district') {
      data = {
        locations: [{
          _id: 'district-1',
          name: 'District One',
          lgdCode: 'test-district-code'
        }]
      };
    } else if (level === 'subdistrict') {
      data = {
        locations: [{
          _id: 'mandal-1',
          name: 'Mandal One',
          lgdCode: 'test-subdistrict-code'
        }]
      };
    } else if (level === 'village') {
      data = {
        locations: [
          { _id: 'village-1', name: 'Village One' },
          { _id: 'village-2', name: 'Village Two' }
        ],
        total: 2,
        hasMore: false
      };
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
  });

  renderAt('/admin');
  fireEvent.click(await screen.findByRole('button', { name: 'Locations' }));
  fireEvent.change(screen.getByLabelText('Level'), { target: { value: 'village' } });
  fireEvent.change(screen.getByLabelText('State'), { target: { value: 'State One' } });
  fireEvent.change(await screen.findByLabelText('District'), { target: { value: 'District One' } });
  fireEvent.change(await screen.findByLabelText('Mandal / Taluk'), { target: { value: 'Mandal One' } });

  const villageSelect = await screen.findByLabelText('Village');
  expect(await screen.findByRole('option', { name: 'Village One' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Village Two' })).toBeInTheDocument();
  expect(villageSelect).toBeRequired();
  expect(requestedUrls.some((url) => {
    const requestUrl = new URL(url);
    return requestUrl.searchParams.get('level') === 'village' &&
      requestUrl.searchParams.get('stateCode') === 'test-state-code' &&
      requestUrl.searchParams.get('districtCode') === 'test-district-code' &&
      requestUrl.searchParams.get('subdistrictCode') === 'test-subdistrict-code' &&
      requestUrl.searchParams.get('subdistrict') === 'Mandal One';
  })).toBe(true);

  fireEvent.change(villageSelect, { target: { value: '__manual__' } });
  expect(screen.getByLabelText('New village name')).toBeRequired();
});

test('farmer product form requires a photo and submits it as multipart data', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));
  global.fetch.mockImplementation((url) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(url.endsWith('/api/products/mine')
      ? { products: [] }
      : { product: { _id: 'product-1' } })
  }));

  renderAt('/products');
  fireEvent.click(await screen.findByRole('button', { name: /Add New Product/i }));
  const imageInput = screen.getByLabelText(/Product Photo \(required\)/i);
  expect(imageInput).toBeRequired();
  fireEvent.change(screen.getByPlaceholderText('Example: Organic Rice'), {
    target: { value: 'Fresh tomatoes' }
  });
  fireEvent.change(screen.getByPlaceholderText('Enter price'), {
    target: { value: '35' }
  });
  fireEvent.change(screen.getByPlaceholderText('Enter quantity'), {
    target: { value: '20' }
  });
  fireEvent.change(screen.getByPlaceholderText('Enter location'), {
    target: { value: 'Test Village' }
  });
  fireEvent.change(imageInput, {
    target: {
      files: [new File(['test image'], 'tomatoes.png', { type: 'image/png' })]
    }
  });
  fireEvent.click(screen.getByRole('button', { name: /Save Product/i }));

  await waitFor(() => {
    const uploadCall = global.fetch.mock.calls.find(([url]) => url.endsWith('/api/products'));
    expect(uploadCall).toBeDefined();
    expect(uploadCall[1].body).toBeInstanceOf(FormData);
    expect(uploadCall[1].body.get('image')).toBeInstanceOf(File);
    expect(uploadCall[1].headers['Content-Type']).toBeUndefined();
  });
});

test('buyer dashboard displays the farmer uploaded product photo', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'buyer-1',
    role: 'buyer',
    name: 'Test Buyer'
  }));
  global.fetch.mockImplementation((url) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(url.endsWith('/api/products')
      ? {
        products: [{
          _id: 'product-1',
          name: 'Fresh tomatoes',
          image: '/uploads/products/tomatoes.png',
          category: 'Vegetables',
          description: '',
          seller: { name: 'Test Farmer' },
          price: 35,
          unit: 'kg',
          quantity: 20,
          location: 'Test Village'
        }]
      }
      : { orders: [] })
  }));

  renderAt('/buyer');

  const productPhoto = await screen.findByRole('img', { name: 'Fresh tomatoes' });
  expect(productPhoto).toHaveAttribute(
    'src',
    'http://localhost:5000/uploads/products/tomatoes.png'
  );
  fireEvent.error(productPhoto);
  expect(screen.getByRole('img', { name: 'Fresh tomatoes: Vegetables' })).toBeInTheDocument();
});

test('homepage features uploaded product photos from approved marketplace listings', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({
      products: [{
        _id: 'product-home-1',
        name: 'Fresh tomatoes',
        image: '/uploads/products/tomatoes.png',
        category: 'Vegetables',
        price: 35,
        unit: 'kg',
        location: 'Test Village'
      }]
    })
  });

  renderAt('/');
  const productPhoto = await screen.findByRole('img', { name: 'Fresh tomatoes' });
  expect(productPhoto).toHaveAttribute(
    'src',
    'http://localhost:5000/uploads/products/tomatoes.png'
  );
  expect(screen.getByRole('link', { name: /View marketplace/i })).toHaveAttribute('href', '/marketplace');
});

test('buyer dashboard switches sidebar views and submits marketplace filters', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'buyer-1',
    role: 'buyer',
    name: 'Test Buyer'
  }));
  global.fetch.mockImplementation((url) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(url.endsWith('/api/orders')
      ? { orders: [] }
      : { products: [] })
  }));

  renderAt('/buyer');
  expect(await screen.findByRole('heading', { name: /Hello, Test Buyer/ })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /My Cart/i }));
  expect(screen.getByRole('heading', { name: 'Your cart' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Marketplace/i }));

  fireEvent.change(screen.getByLabelText('Search crops'), { target: { value: 'tomato' } });
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Vegetables' } });
  fireEvent.change(screen.getByLabelText('Min price (₹)'), { target: { value: '10' } });
  fireEvent.change(screen.getByLabelText('Max price (₹)'), { target: { value: '60' } });
  fireEvent.change(screen.getByLabelText('Min stock'), { target: { value: '5' } });
  fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Paderu' } });
  fireEvent.click(screen.getByRole('button', { name: /Apply filters/i }));

  await waitFor(() => {
    const filteredRequest = global.fetch.mock.calls.find(([url]) => url.includes('/api/products?'));
    expect(filteredRequest).toBeDefined();
    const url = new URL(filteredRequest[0]);
    expect(url.searchParams.get('search')).toBe('tomato');
    expect(url.searchParams.get('category')).toBe('Vegetables');
    expect(url.searchParams.get('minPrice')).toBe('10');
    expect(url.searchParams.get('maxPrice')).toBe('60');
    expect(url.searchParams.get('minQuantity')).toBe('5');
    expect(url.searchParams.get('location')).toBe('Paderu');
  });
});

test('officer sections are selected from the sidebar instead of stacked on the page', async () => {
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'officer-1',
    role: 'officer',
    name: 'Test Officer'
  }));
  global.fetch.mockImplementation((url) => {
    const data = url.endsWith('/api/officer/summary')
      ? { pendingListings: 0, openReports: 0, seriousReports: 0, publishedAdvisories: 0 }
      : url.endsWith('/api/officer/products')
        ? { products: [] }
        : url.endsWith('/api/officer/reports')
          ? { reports: [] }
          : { advisories: [] };
    return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
  });

  renderAt('/officer');
  expect(await screen.findByRole('heading', { name: /Welcome, Test Officer/ })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Farmer product listings' })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Listing reviews/i }));
  expect(await screen.findByRole('heading', { name: 'Farmer product listings' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Crop reports/i }));
  expect(await screen.findByRole('heading', { name: 'Crop issue reports' })).toBeInTheDocument();
});

test('shows marketplace listings on their own public page', async () => {
  renderAt('/marketplace');

  expect(await screen.findByText('Fresh tomatoes')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    'http://localhost:5000/api/products',
    expect.any(Object)
  );
});

test('shows a visible error when marketplace loading fails', async () => {
  global.fetch.mockRejectedValue(new Error('Network unavailable'));

  renderAt('/marketplace');

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Cannot reach the AgriConnect backend at http://localhost:5000.'
  );
});

test('market prices have a separate bilingual page', async () => {
  renderAt('/market');

  expect(screen.getByRole('heading', { level: 1, name: 'Crop Market Prices' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'తెలుగు' }));

  expect(screen.getByRole('heading', { level: 1, name: 'పంటల మార్కెట్ ధరలు' })).toBeInTheDocument();
});

test('switches the homepage language to Telugu', async () => {
  renderAt('/');

  fireEvent.click(screen.getByRole('button', { name: 'తెలుగు' }));

  expect(await screen.findByText('కలిసి ఎదుగుదాం,')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument();
});

test('redirects unauthenticated admin dashboard visits to admin login', async () => {
  renderAt('/admin');

  await waitFor(() => {
    expect(screen.getByRole('heading', { name: 'Admin Sign In' })).toBeInTheDocument();
  });
  expect(screen.queryByText('Create Account')).not.toBeInTheDocument();
});

test('redirects unauthenticated officer dashboard visits to officer login', async () => {
  renderAt('/officer');

  await waitFor(() => {
    expect(screen.getByRole('heading', { name: 'Agriculture Officer Sign In' })).toBeInTheDocument();
  });
  expect(screen.queryByText('Create Account')).not.toBeInTheDocument();
});

test('admin login stores only user state and opens the admin dashboard', async () => {
  global.fetch.mockImplementation((url) => {
    if (url.endsWith('/api/auth/admin/login')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          message: 'Login successful',
          user: {
            id: 'admin-1',
            name: 'Test Admin',
            email: 'admin@example.test',
            role: 'admin'
          }
        })
      });
    }

    const data = url.endsWith('/api/admin/users')
      ? { users: [] }
      : url.endsWith('/api/admin/orders')
        ? { orders: [] }
        : url.endsWith('/api/admin/content')
          ? { crops: [], marketPrices: [], schemes: [] }
          : url.endsWith('/api/locations/admin/all')
            ? { locations: [] }
            : url.endsWith('/api/admin/summary')
              ? { farmers: 0, buyers: 0, officers: 0, pendingAccounts: 0, products: 0, orders: 0, pendingOrders: 0 }
              : { products: [], locations: [] };
    return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
  });

  renderAt('/admin/login');
  fireEvent.change(screen.getByPlaceholderText('Enter your email address'), {
    target: { value: 'admin@example.test' }
  });
  fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
    target: { value: 'test-admin-password' }
  });
  fireEvent.click(screen.getByRole('button', { name: /Login to Account/ }));

  expect(await screen.findByRole('heading', { name: 'Administrator Dashboard' })).toBeInTheDocument();
  expect(sessionStorage.getItem('agriCurrentUser')).toContain('"role":"admin"');
  expect(localStorage.getItem('agriAccessToken')).toBeNull();
  expect(sessionStorage.getItem('agriAccessToken')).toBeNull();
  expect(global.fetch).toHaveBeenCalledWith(
    'http://localhost:5000/api/auth/admin/login',
    expect.objectContaining({ credentials: 'include' })
  );
});

test('invalid admin credentials show the backend error', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    status: 401,
    json: () => Promise.resolve({ message: 'Invalid email or password' })
  });

  renderAt('/admin/login');
  fireEvent.change(screen.getByPlaceholderText('Enter your email address'), {
    target: { value: 'admin@example.test' }
  });
  fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
    target: { value: 'incorrect-password' }
  });
  fireEvent.click(screen.getByRole('button', { name: /Login to Account/ }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  expect(localStorage.getItem('agriAccessToken')).toBeNull();
  expect(sessionStorage.getItem('agriAccessToken')).toBeNull();
});

test('a farmer cannot stay on the admin dashboard route', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ products: [], orders: [], totalEarnings: 0 })
  });
  sessionStorage.setItem('agriCurrentUser', JSON.stringify({
    id: 'farmer-1',
    role: 'farmer',
    name: 'Test Farmer'
  }));

  renderAt('/admin');

  await waitFor(() => {
    expect(window.location.pathname).toBe('/dashboard');
  });
  expect(screen.queryByRole('heading', { name: 'Administrator Dashboard' })).not.toBeInTheDocument();
});

test('registration loads code-linked locations and displays Telugu names with English fallback', async () => {
  const requestedUrls = [];
  global.fetch.mockImplementation((url) => {
    requestedUrls.push(url);
    const requestUrl = new URL(url);
    const level = requestUrl.searchParams.get('level');
    let locations = [];
    if (level === 'state') {
      locations = [
        {
          _id: 'state-1',
          name: 'State One',
          nameTe: 'రాష్ట్రం ఒకటి',
          lgdCode: 'test-state-code-1'
        },
        {
          _id: 'state-2',
          name: 'State Two',
          lgdCode: 'test-state-code-2'
        }
      ];
    } else if (
      level === 'district' &&
      requestUrl.searchParams.get('stateCode') === 'test-state-code-1'
    ) {
      locations = [{
        _id: 'district-1',
        name: 'District One',
        lgdCode: 'test-district-code-1'
      }];
    } else if (
      level === 'subdistrict' &&
      requestUrl.searchParams.get('districtCode') === 'test-district-code-1'
    ) {
      locations = [
        {
          _id: 'mandal-1',
          name: 'Mandal One',
          lgdCode: 'test-subdistrict-code-1'
        },
        {
          _id: 'mandal-2',
          name: 'Mandal Two',
          lgdCode: 'test-subdistrict-code-2'
        }
      ];
    } else if (
      level === 'village' &&
      requestUrl.searchParams.get('subdistrictCode') === 'test-subdistrict-code-1'
    ) {
      locations = [{
        _id: 'village-1',
        name: 'Village One',
        lgdCode: 'test-village-code-1'
      }];
    } else if (
      level === 'village' &&
      requestUrl.searchParams.get('subdistrictCode') === 'test-subdistrict-code-2'
    ) {
      locations = [{
        _id: 'village-2',
        name: 'Village Two',
        lgdCode: 'test-village-code-2'
      }];
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ locations })
    });
  });

  renderAt('/register');
  const [accountType, stateSelect, districtSelect, subdistrictSelect, villageSelect] =
    screen.getAllByRole('combobox');
  expect(accountType).toBeInTheDocument();
  await screen.findByRole('option', { name: 'State One' });
  fireEvent.change(stateSelect, { target: { value: 'State One' } });
  await screen.findByRole('option', { name: 'District One' });
  expect(requestedUrls.some((url) =>
    url.includes('stateCode=test-state-code-1')
  )).toBe(true);

  fireEvent.change(districtSelect, { target: { value: 'District One' } });
  await screen.findByRole('option', { name: 'Mandal One' });
  fireEvent.change(subdistrictSelect, { target: { value: 'Mandal One' } });
  await screen.findByRole('option', { name: 'Village One' });
  expect(villageSelect).toBeRequired();
  fireEvent.change(subdistrictSelect, { target: { value: 'Mandal Two' } });
  await screen.findByRole('option', { name: 'Village Two' });
  expect(screen.queryByRole('option', { name: 'Village One' })).not.toBeInTheDocument();
  expect(requestedUrls.some((url) => {
    const requestUrl = new URL(url);
    return requestUrl.searchParams.get('level') === 'village' &&
      requestUrl.searchParams.get('state') === 'State One' &&
      requestUrl.searchParams.get('stateCode') === 'test-state-code-1' &&
      requestUrl.searchParams.get('district') === 'District One' &&
      requestUrl.searchParams.get('districtCode') === 'test-district-code-1' &&
      requestUrl.searchParams.get('subdistrict') === 'Mandal Two' &&
      requestUrl.searchParams.get('subdistrictCode') === 'test-subdistrict-code-2';
  })).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'తెలుగు' }));
  expect(screen.getByRole('option', { name: 'రాష్ట్రం ఒకటి' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'District One' })).toBeInTheDocument();

  fireEvent.change(stateSelect, { target: { value: 'State Two' } });
  await waitFor(() => expect(districtSelect).toHaveValue(''));
});

test('a late village response cannot replace options for the newly selected mandal', async () => {
  let resolveFirstVillage;
  global.fetch.mockImplementation((url) => {
    const requestUrl = new URL(url);
    const level = requestUrl.searchParams.get('level');
    let locations = [];

    if (level === 'state') {
      locations = [{
        _id: 'state-1',
        name: 'State One',
        lgdCode: 'state-code-1'
      }];
    } else if (level === 'district') {
      locations = [{
        _id: 'district-1',
        name: 'District One',
        lgdCode: 'district-code-1'
      }];
    } else if (level === 'subdistrict') {
      locations = [
        { _id: 'mandal-1', name: 'Mandal One', lgdCode: 'mandal-code-1' },
        { _id: 'mandal-2', name: 'Mandal Two', lgdCode: 'mandal-code-2' }
      ];
    } else if (
      level === 'village' &&
      requestUrl.searchParams.get('subdistrictCode') === 'mandal-code-1'
    ) {
      return new Promise((resolve) => {
        resolveFirstVillage = resolve;
      });
    } else if (
      level === 'village' &&
      requestUrl.searchParams.get('subdistrictCode') === 'mandal-code-2'
    ) {
      locations = [{ _id: 'village-2', name: 'Village Two' }];
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ locations })
    });
  });

  renderAt('/register');
  const [, stateSelect, districtSelect, mandalSelect] = screen.getAllByRole('combobox');

  await screen.findByRole('option', { name: 'State One' });
  fireEvent.change(stateSelect, { target: { value: 'State One' } });
  await screen.findByRole('option', { name: 'District One' });
  fireEvent.change(districtSelect, { target: { value: 'District One' } });
  await screen.findByRole('option', { name: 'Mandal One' });
  fireEvent.change(mandalSelect, { target: { value: 'Mandal One' } });
  await waitFor(() => expect(resolveFirstVillage).toBeDefined());

  fireEvent.change(mandalSelect, { target: { value: 'Mandal Two' } });
  await screen.findByRole('option', { name: 'Village Two' });
  await act(async () => {
    resolveFirstVillage({
      ok: true,
      json: () => Promise.resolve({
        locations: [{ _id: 'stale-village', name: 'Stale Village' }]
      })
    });
  });

  expect(screen.queryByRole('option', { name: 'Stale Village' })).not.toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Village Two' })).toBeInTheDocument();
});
