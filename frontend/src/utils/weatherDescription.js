const descriptions = {
  0: ["Clear sky", "నిర్మలమైన ఆకాశం"],
  1: ["Mainly clear", "ప్రధానంగా నిర్మలమైన ఆకాశం"],
  2: ["Partly cloudy", "పాక్షికంగా మేఘావృతం"],
  3: ["Overcast", "పూర్తిగా మేఘావృతం"],
  45: ["Fog", "పొగమంచు"],
  48: ["Depositing rime fog", "గడ్డకట్టే పొగమంచు"],
  51: ["Light drizzle", "తేలికపాటి చినుకులు"],
  53: ["Moderate drizzle", "మోస్తరు చినుకులు"],
  55: ["Dense drizzle", "దట్టమైన చినుకులు"],
  56: ["Light freezing drizzle", "తేలికపాటి గడ్డకట్టే చినుకులు"],
  57: ["Dense freezing drizzle", "దట్టమైన గడ్డకట్టే చినుకులు"],
  61: ["Slight rain", "తేలికపాటి వర్షం"],
  63: ["Moderate rain", "మోస్తరు వర్షం"],
  65: ["Heavy rain", "భారీ వర్షం"],
  66: ["Light freezing rain", "తేలికపాటి గడ్డకట్టే వర్షం"],
  67: ["Heavy freezing rain", "భారీ గడ్డకట్టే వర్షం"],
  71: ["Slight snowfall", "తేలికపాటి మంచు వర్షం"],
  73: ["Moderate snowfall", "మోస్తరు మంచు వర్షం"],
  75: ["Heavy snowfall", "భారీ మంచు వర్షం"],
  77: ["Snow grains", "మంచు రేణువులు"],
  80: ["Slight rain showers", "తేలికపాటి జల్లులు"],
  81: ["Moderate rain showers", "మోస్తరు జల్లులు"],
  82: ["Violent rain showers", "తీవ్రమైన జల్లులు"],
  85: ["Slight snow showers", "తేలికపాటి మంచు జల్లులు"],
  86: ["Heavy snow showers", "భారీ మంచు జల్లులు"],
  95: ["Thunderstorm", "ఉరుములతో కూడిన వర్షం"],
  96: ["Thunderstorm with slight hail", "తేలికపాటి వడగళ్లతో ఉరుములతో కూడిన వర్షం"],
  99: ["Thunderstorm with heavy hail", "భారీ వడగళ్లతో ఉరుములతో కూడిన వర్షం"]
};

export function getWeatherDescription(code, language = "en") {
  if (code === undefined || code === null) {
    return language === "te" ? "పరిస్థితి అందుబాటులో లేదు" : "Condition unavailable";
  }

  const description = descriptions[code];
  if (!description) {
    return language === "te" ? "తెలియని వాతావరణ పరిస్థితి" : "Unknown weather condition";
  }

  return description[language === "te" ? 1 : 0];
}
