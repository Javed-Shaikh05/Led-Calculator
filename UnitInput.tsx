"use client";

import { useState } from "react";

const unitRegex = /([\d.]+)\s*(mm|cm|m|inch|in|ft|feet)?/i;

const UnitInput = () => {
  const [input, setInput] = useState("");
  const [feet, setFeet] = useState<number | null>(null);
  const [mm, setMM] = useState<number | null>(null);

  const convert = (value: string) => {
    const match = value.match(unitRegex);
    if (!match) {
      setFeet(null);
      setMM(null);
      return;
    }

    const num = parseFloat(match[1]);
    const unit = match[2]?.toLowerCase() || "ft";

    let valueInFeet = 0;
    let valueInMM = 0;

    switch (unit) {
      case "mm":
        valueInFeet = num / 304.8;
        valueInMM = num;
        break;
      case "cm":
        valueInFeet = (num * 10) / 304.8;
        valueInMM = num * 10;
        break;
      case "m":
        valueInFeet = (num * 1000) / 304.8;
        valueInMM = num * 1000;
        break;
      case "inch":
      case "in":
        valueInFeet = num / 12;
        valueInMM = num * 25.4;
        break;
      case "ft":
      case "feet":
      default:
        valueInFeet = num;
        valueInMM = num * 304.8;
    }

    setFeet(parseFloat(valueInFeet.toFixed(2)));
    setMM(parseFloat(valueInMM.toFixed(2)));
  };

  return (
    <div className="w-full max-w-md mx-auto mt-6 sm:mt-10 p-4 sm:p-6 bg-white shadow-md rounded-xl space-y-4 sm:space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-blue-600 text-center">
        Enter LED Wall Size
      </h2>

      <input
        type="text"
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          convert(e.target.value);
        }}
        placeholder="e.g., 3200mm, 12ft, 2.5m, 90inch"
        className="w-full p-3 sm:p-4 border border-gray-300 rounded-md text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
      />

      {feet !== null && mm !== null && (
        <div className="bg-blue-50 p-4 sm:p-6 rounded-md border border-blue-200 space-y-2 sm:space-y-3">
          <p className="text-blue-700 font-semibold text-base sm:text-lg">
            ✅ Converted Dimensions:
          </p>
          <ul className="list-disc list-inside space-y-1 mt-2 text-blue-900 text-sm sm:text-base">
            <li>
              <strong>Feet:</strong> {feet} ft
            </li>
            <li>
              <strong>Millimeters:</strong> {mm} mm
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default UnitInput;
