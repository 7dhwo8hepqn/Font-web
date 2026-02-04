
import React, { useMemo } from 'react';
import { UNICODE_MAPS } from '../constants';
import { FancyTextVariant } from '../types';
import { Copy, Check } from 'lucide-react';

interface Props {
  text: string;
}

const FancyTextGenerator: React.FC<Props> = ({ text }) => {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const applyMap = (input: string, map: Record<string, string>) => {
    return input.split('').map(char => map[char] || char).join('');
  };

  const variants = useMemo<FancyTextVariant[]>(() => {
    if (!text.trim()) return [];
    return [
      { name: 'Fraktur', text: applyMap(text, UNICODE_MAPS.fraktur) },
      { name: 'Bold Serif', text: applyMap(text, UNICODE_MAPS.bold) },
      { name: 'Italic', text: applyMap(text, UNICODE_MAPS.italic) },
      { name: 'Script', text: applyMap(text, UNICODE_MAPS.script) },
      { name: 'Small Caps', text: text.toUpperCase() },
      { name: 'Spaced Out', text: text.split('').join(' ') },
    ];
  }, [text]);

  const handleCopy = (val: string, index: number) => {
    navigator.clipboard.writeText(val);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!text.trim()) return null;

  return (
    <div className="mt-12">
      <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
        <span className="w-8 h-8 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-sm">✨</span>
        Social Media Fonts (Unicode)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {variants.map((variant, i) => (
          <div key={variant.name} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-purple-300 transition-all group shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{variant.name}</span>
              <button 
                onClick={() => handleCopy(variant.text, i)}
                className="p-1.5 hover:bg-slate-100 rounded-md transition-colors text-slate-400 group-hover:text-purple-600"
              >
                {copiedIndex === i ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
            <div className="text-lg text-slate-800 break-words font-medium">
              {variant.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FancyTextGenerator;
