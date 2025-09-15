import { useMemo } from 'react';

interface MacroDonutProps {
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showLabels?: boolean;
}

export function MacroDonut({ 
  protein, 
  carbs, 
  fat, 
  calories,
  size = 120, 
  strokeWidth = 8, 
  className = "",
  showLabels = true
}: MacroDonutProps) {
  const macroData = useMemo(() => {
    // Calculate calories from macros
    const proteinCals = protein * 4;
    const carbsCals = carbs * 4;
    const fatCals = fat * 9;
    const totalMacroCals = proteinCals + carbsCals + fatCals;
    
    // Calculate percentages
    const proteinPercent = (proteinCals / totalMacroCals) * 100;
    const carbsPercent = (carbsCals / totalMacroCals) * 100;
    const fatPercent = (fatCals / totalMacroCals) * 100;
    
    // Calculate circumference and offsets for donut segments
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    
    const proteinStroke = (proteinPercent / 100) * circumference;
    const carbsStroke = (carbsPercent / 100) * circumference;
    const fatStroke = (fatPercent / 100) * circumference;
    
    return {
      proteinPercent: Math.round(proteinPercent),
      carbsPercent: Math.round(carbsPercent),
      fatPercent: Math.round(fatPercent),
      radius,
      circumference,
      proteinStroke,
      carbsStroke,
      fatStroke,
      proteinOffset: 0,
      carbsOffset: proteinStroke,
      fatOffset: proteinStroke + carbsStroke
    };
  }, [protein, carbs, fat, size, strokeWidth]);

  const center = size / 2;

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={macroData.radius}
          stroke="hsl(var(--border))"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        
        {/* Protein segment */}
        <circle
          cx={center}
          cy={center}
          r={macroData.radius}
          stroke="hsl(var(--chart-2))"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${macroData.proteinStroke} ${macroData.circumference - macroData.proteinStroke}`}
          strokeDashoffset={-macroData.proteinOffset}
          className="transition-all duration-500 ease-in-out"
        />
        
        {/* Carbs segment */}
        <circle
          cx={center}
          cy={center}
          r={macroData.radius}
          stroke="hsl(var(--chart-1))"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${macroData.carbsStroke} ${macroData.circumference - macroData.carbsStroke}`}
          strokeDashoffset={-macroData.carbsOffset}
          className="transition-all duration-500 ease-in-out"
        />
        
        {/* Fat segment */}
        <circle
          cx={center}
          cy={center}
          r={macroData.radius}
          stroke="hsl(var(--chart-3))"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${macroData.fatStroke} ${macroData.circumference - macroData.fatStroke}`}
          strokeDashoffset={-macroData.fatOffset}
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold">{calories}</span>
        <span className="text-xs text-muted-foreground">kcal</span>
      </div>
      
      {/* Labels */}
      {showLabels && (
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
          <div className="flex space-x-4 text-xs">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-chart-2 rounded-full mr-1"></div>
              <span className="text-muted-foreground">P: {macroData.proteinPercent}%</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-chart-1 rounded-full mr-1"></div>
              <span className="text-muted-foreground">C: {macroData.carbsPercent}%</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-chart-3 rounded-full mr-1"></div>
              <span className="text-muted-foreground">F: {macroData.fatPercent}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
