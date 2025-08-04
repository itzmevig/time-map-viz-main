import React, { useCallback, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useWeatherStore } from '@/store/weatherStore';
import { format, addHours, differenceInHours } from 'date-fns';
import { Calendar, Clock } from 'lucide-react';

export const TimelineSlider: React.FC = () => {
  const {
    timeline,
    setTimelineMode,
    setCurrentTime,
    setTimeRange,
  } = useWeatherStore();

  const totalHours = useMemo(() => {
    return differenceInHours(timeline.maxDate, timeline.minDate);
  }, [timeline.minDate, timeline.maxDate]);

  const getCurrentHourIndex = useCallback(() => {
    return differenceInHours(timeline.currentTime, timeline.minDate);
  }, [timeline.currentTime, timeline.minDate]);

  const getStartHourIndex = useCallback(() => {
    if (!timeline.startTime) return 0;
    return differenceInHours(timeline.startTime, timeline.minDate);
  }, [timeline.startTime, timeline.minDate]);

  const getEndHourIndex = useCallback(() => {
    if (!timeline.endTime) return totalHours;
    return differenceInHours(timeline.endTime, timeline.minDate);
  }, [timeline.endTime, timeline.minDate, totalHours]);

  const handleSingleSliderChange = (value: number[]) => {
    const newTime = addHours(timeline.minDate, value[0]);
    setCurrentTime(newTime);
  };

  const handleRangeSliderChange = (value: number[]) => {
    const startTime = addHours(timeline.minDate, value[0]);
    const endTime = addHours(timeline.minDate, value[1]);
    setTimeRange(startTime, endTime);
  };

  const formatTickLabel = (hours: number) => {
    const date = addHours(timeline.minDate, hours);
    return format(date, 'MMM dd');
  };

  const generateTicks = () => {
    const ticks = [];
    const tickInterval = Math.ceil(totalHours / 10); // Show ~10 ticks
    for (let i = 0; i <= totalHours; i += tickInterval) {
      ticks.push(i);
    }
    return ticks;
  };

  return (
    <Card className="p-6 bg-gradient-card shadow-elegant">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Timeline Control</h3>
          </div>
          
          <div className="flex items-center gap-3">
            <Label htmlFor="timeline-mode" className="text-sm font-medium">
              Range Mode
            </Label>
            <Switch
              id="timeline-mode"
              checked={timeline.mode === 'range'}
              onCheckedChange={(checked) =>
                setTimelineMode(checked ? 'range' : 'single')
              }
            />
          </div>
        </div>

        {/* Current Selection Display */}
        <div className="flex items-center gap-4 p-3 bg-accent/50 rounded-lg">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          {timeline.mode === 'single' ? (
            <span className="text-sm font-medium">
              Selected: {format(timeline.currentTime, 'PPP p')}
            </span>
          ) : (
            <span className="text-sm font-medium">
              Range: {timeline.startTime && format(timeline.startTime, 'MMM dd HH:mm')} -{' '}
              {timeline.endTime && format(timeline.endTime, 'MMM dd HH:mm')}
            </span>
          )}
        </div>

        {/* Slider */}
        <div className="space-y-4">
          <div className="relative">
            {timeline.mode === 'single' ? (
              <input
                type="range"
                min={0}
                max={totalHours}
                value={getCurrentHourIndex()}
                onChange={(e) => handleSingleSliderChange([parseInt(e.target.value)])}
                className="w-full h-2 bg-accent rounded-lg appearance-none cursor-pointer slider-thumb"
              />
            ) : (
              <div className="relative">
                <input
                  type="range"
                  min={0}
                  max={totalHours}
                  value={getStartHourIndex()}
                  onChange={(e) => 
                    handleRangeSliderChange([parseInt(e.target.value), getEndHourIndex()])
                  }
                  className="absolute w-full h-2 bg-accent rounded-lg appearance-none cursor-pointer slider-thumb"
                />
                <input
                  type="range"
                  min={0}
                  max={totalHours}
                  value={getEndHourIndex()}
                  onChange={(e) => 
                    handleRangeSliderChange([getStartHourIndex(), parseInt(e.target.value)])
                  }
                  className="absolute w-full h-2 bg-transparent rounded-lg appearance-none cursor-pointer slider-thumb"
                />
              </div>
            )}
          </div>

          {/* Tick marks */}
          <div className="relative flex justify-between text-xs text-muted-foreground">
            {generateTicks().map((tick) => (
              <span key={tick} className="text-center">
                {formatTickLabel(tick)}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentTime(new Date())}
            className="text-xs"
          >
            Now
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentTime(addHours(new Date(), -24))}
            className="text-xs"
          >
            24h ago
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentTime(addHours(new Date(), -168))}
            className="text-xs"
          >
            1 week ago
          </Button>
        </div>
      </div>

      <style>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: hsl(var(--primary));
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          border: 2px solid white;
        }
        
        .slider-thumb::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: hsl(var(--primary));
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </Card>
  );
};