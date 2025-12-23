'use client';

import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_COLORS } from '@/types';

interface ColorPickerProps {
  selectedColor: string;
  customColors: string[];
  onSelectColor: (color: string) => void;
  onSaveCustomColor: (color: string) => void;
  onRemoveCustomColor: (color: string) => void;
  onClose: () => void;
}

export default function ColorPicker({
  selectedColor,
  customColors,
  onSelectColor,
  onSaveCustomColor,
  onRemoveCustomColor,
  onClose,
}: ColorPickerProps) {
  const [showRgbInput, setShowRgbInput] = useState(false);
  const [r, setR] = useState(128);
  const [g, setG] = useState(128);
  const [b, setB] = useState(128);

  const currentRgbColor = `rgb(${r}, ${g}, ${b})`;

  const handleApplyRgb = () => {
    onSelectColor(currentRgbColor);
    setShowRgbInput(false);
  };

  const handleSaveAsDefault = () => {
    if (!customColors.includes(currentRgbColor) && !DEFAULT_COLORS.includes(currentRgbColor)) {
      onSaveCustomColor(currentRgbColor);
    }
    onSelectColor(currentRgbColor);
    setShowRgbInput(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Select Color</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        {/* Default Colors */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Default Colors</p>
          <div className="grid grid-cols-4 gap-2">
            {DEFAULT_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => onSelectColor(color)}
                className={`w-12 h-12 rounded-lg border-2 ${
                  selectedColor === color ? 'border-gray-800' : 'border-transparent'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Custom Colors */}
        {customColors.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Custom Colors</p>
            <div className="grid grid-cols-4 gap-2">
              {customColors.map((color) => (
                <div key={color} className="relative group">
                  <button
                    onClick={() => onSelectColor(color)}
                    className={`w-12 h-12 rounded-lg border-2 ${
                      selectedColor === color ? 'border-gray-800' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveCustomColor(color);
                    }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RGB Input Section */}
        {!showRgbInput ? (
          <button
            onClick={() => setShowRgbInput(true)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <Plus size={16} />
            <span>Custom RGB Color</span>
          </button>
        ) : (
          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-3">Custom RGB Color</p>

            {/* Preview */}
            <div
              className="w-full h-16 rounded-lg mb-4 border"
              style={{ backgroundColor: currentRgbColor }}
            />

            {/* RGB Sliders */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm">
                  <label className="text-red-600">R</label>
                  <span className="text-gray-600">{r}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={r}
                  onChange={(e) => setR(Number(e.target.value))}
                  className="w-full h-2 bg-gradient-to-r from-black to-red-500 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm">
                  <label className="text-green-600">G</label>
                  <span className="text-gray-600">{g}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={g}
                  onChange={(e) => setG(Number(e.target.value))}
                  className="w-full h-2 bg-gradient-to-r from-black to-green-500 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm">
                  <label className="text-blue-600">B</label>
                  <span className="text-gray-600">{b}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full h-2 bg-gradient-to-r from-black to-blue-500 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={handleApplyRgb}
                className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
              >
                Apply
              </button>
              <button
                onClick={handleSaveAsDefault}
                className="flex-1 bg-green-600 text-white py-2 rounded-md hover:bg-green-700"
              >
                Save as Default
              </button>
            </div>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full mt-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
      </div>
    </div>
  );
}
