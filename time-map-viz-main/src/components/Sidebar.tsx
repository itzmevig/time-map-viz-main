import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useWeatherStore } from '@/store/weatherStore';
import { ColorThreshold, Polygon } from '@/types/weather';
import { Settings, Trash2, Edit, Plus, Palette, Database } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const colorOptions = [
  { value: '#3b82f6', label: 'Blue', class: 'bg-blue-500' },
  { value: '#10b981', label: 'Green', class: 'bg-green-500' },
  { value: '#ef4444', label: 'Red', class: 'bg-red-500' },
  { value: '#f59e0b', label: 'Orange', class: 'bg-orange-500' },
  { value: '#8b5cf6', label: 'Purple', class: 'bg-purple-500' },
  { value: '#06b6d4', label: 'Cyan', class: 'bg-cyan-500' },
  { value: '#84cc16', label: 'Lime', class: 'bg-lime-500' },
  { value: '#f97316', label: 'Amber', class: 'bg-amber-500' },
];

export const Sidebar: React.FC = () => {
  const {
    polygons,
    updatePolygon,
    deletePolygon,
    defaultThresholds,
    setDefaultThresholds,
    selectedDataSource,
    setSelectedDataSource,
    dataSources,
  } = useWeatherStore();

  const [editingPolygon, setEditingPolygon] = useState<string | null>(null);
  const [editingThresholds, setEditingThresholds] = useState<ColorThreshold[]>([]);
  const [newPolygonName, setNewPolygonName] = useState('');

  const handleEditPolygon = (polygon: Polygon) => {
    setEditingPolygon(polygon.id);
    setEditingThresholds([...polygon.thresholds]);
    setNewPolygonName(polygon.name);
  };

  const handleSavePolygon = () => {
    if (editingPolygon) {
      updatePolygon(editingPolygon, {
        name: newPolygonName,
        thresholds: editingThresholds,
      });
      setEditingPolygon(null);
      setNewPolygonName('');
      toast({
        title: 'Polygon Updated',
        description: 'Polygon settings have been saved.',
      });
    }
  };

  const handleAddThreshold = () => {
    const newThreshold: ColorThreshold = {
      id: `threshold-${Date.now()}`,
      min: 0,
      max: 10,
      color: '#3b82f6',
      label: 'New Threshold',
    };
    setEditingThresholds([...editingThresholds, newThreshold]);
  };

  const handleUpdateThreshold = (index: number, updates: Partial<ColorThreshold>) => {
    const updated = [...editingThresholds];
    updated[index] = { ...updated[index], ...updates };
    setEditingThresholds(updated);
  };

  const handleDeleteThreshold = (index: number) => {
    setEditingThresholds(editingThresholds.filter((_, i) => i !== index));
  };

  const getTemperatureColor = (value: number, thresholds: ColorThreshold[]): string => {
    for (const threshold of thresholds) {
      if (value >= threshold.min && value < threshold.max) {
        return threshold.color;
      }
    }
    return thresholds[0]?.color || '#3b82f6';
  };

  return (
    <Card className="h-full flex flex-col bg-gradient-card shadow-elegant">
      <div className="p-6 border-b">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Dashboard Controls</h2>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          {/* Data Source Selection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <Label className="font-medium">Data Source</Label>
            </div>
            <Select value={selectedDataSource} onValueChange={setSelectedDataSource}>
              <SelectTrigger>
                <SelectValue placeholder="Select data source" />
              </SelectTrigger>
              <SelectContent>
                {dataSources.map((source) => (
                  <SelectItem key={source.id} value={source.id}>
                    {source.name} ({source.unit})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Default Thresholds */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-primary" />
                <Label className="font-medium">Default Thresholds</Label>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Edit Default Thresholds</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    {defaultThresholds.map((threshold, index) => (
                      <div key={threshold.id} className="flex gap-2 items-center">
                        <Input
                          type="number"
                          value={threshold.min}
                          onChange={(e) => {
                            const updated = [...defaultThresholds];
                            updated[index].min = parseFloat(e.target.value);
                            setDefaultThresholds(updated);
                          }}
                          className="w-20"
                        />
                        <span className="text-sm">to</span>
                        <Input
                          type="number"
                          value={threshold.max}
                          onChange={(e) => {
                            const updated = [...defaultThresholds];
                            updated[index].max = parseFloat(e.target.value);
                            setDefaultThresholds(updated);
                          }}
                          className="w-20"
                        />
                        <Select
                          value={threshold.color}
                          onValueChange={(value) => {
                            const updated = [...defaultThresholds];
                            updated[index].color = value;
                            setDefaultThresholds(updated);
                          }}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {colorOptions.map((color) => (
                              <SelectItem key={color.value} value={color.value}>
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded ${color.class}`} />
                                  {color.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          value={threshold.label}
                          onChange={(e) => {
                            const updated = [...defaultThresholds];
                            updated[index].label = e.target.value;
                            setDefaultThresholds(updated);
                          }}
                          className="flex-1"
                          placeholder="Label"
                        />
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-2">
              {defaultThresholds.map((threshold) => (
                <div
                  key={threshold.id}
                  className="flex items-center gap-2 p-2 bg-accent/30 rounded-lg"
                >
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: threshold.color }}
                  />
                  <span className="text-sm">{threshold.label}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Polygons List */}
          <div className="space-y-3">
            <Label className="font-medium">Polygons ({polygons.length})</Label>
            
            {polygons.length === 0 ? (
              <div className="text-center p-4 text-muted-foreground">
                <p className="text-sm">No polygons created yet.</p>
                <p className="text-xs">Use the Draw button on the map to create one.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {polygons.map((polygon) => (
                  <Card key={polygon.id} className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{polygon.name}</h4>
                      <div className="flex gap-1">
                        <Dialog
                          open={editingPolygon === polygon.id}
                          onOpenChange={(open) => {
                            if (!open) {
                              setEditingPolygon(null);
                              setNewPolygonName('');
                            }
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditPolygon(polygon)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Edit Polygon</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label>Name</Label>
                                <Input
                                  value={newPolygonName}
                                  onChange={(e) => setNewPolygonName(e.target.value)}
                                />
                              </div>
                              
                              <div>
                                <div className="flex items-center justify-between mb-3">
                                  <Label>Color Thresholds</Label>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddThreshold}
                                  >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Add
                                  </Button>
                                </div>
                                
                                <div className="space-y-3">
                                  {editingThresholds.map((threshold, index) => (
                                    <div key={threshold.id} className="flex gap-2 items-center">
                                      <Input
                                        type="number"
                                        value={threshold.min}
                                        onChange={(e) =>
                                          handleUpdateThreshold(index, {
                                            min: parseFloat(e.target.value),
                                          })
                                        }
                                        className="w-20"
                                      />
                                      <span className="text-sm">to</span>
                                      <Input
                                        type="number"
                                        value={threshold.max}
                                        onChange={(e) =>
                                          handleUpdateThreshold(index, {
                                            max: parseFloat(e.target.value),
                                          })
                                        }
                                        className="w-20"
                                      />
                                      <Select
                                        value={threshold.color}
                                        onValueChange={(value) =>
                                          handleUpdateThreshold(index, { color: value })
                                        }
                                      >
                                        <SelectTrigger className="w-32">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {colorOptions.map((color) => (
                                            <SelectItem key={color.value} value={color.value}>
                                              <div className="flex items-center gap-2">
                                                <div className={`w-3 h-3 rounded ${color.class}`} />
                                                {color.label}
                                              </div>
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDeleteThreshold(index)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              
                              <div className="flex gap-2">
                                <Button onClick={handleSavePolygon} className="flex-1">
                                  Save Changes
                                </Button>
                                <Button
                                  variant="outline"
                                  onClick={() => setEditingPolygon(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            deletePolygon(polygon.id);
                            toast({
                              title: 'Polygon Deleted',
                              description: 'Polygon has been removed from the map.',
                            });
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded"
                          style={{
                            backgroundColor: polygon.currentValue
                              ? getTemperatureColor(polygon.currentValue, polygon.thresholds)
                              : '#gray',
                          }}
                        />
                        <span>
                          {polygon.currentValue?.toFixed(1) || 'Loading...'}°C
                        </span>
                      </div>
                      <p>Points: {polygon.coordinates.length}</p>
                      <p>Source: {polygon.dataSource}</p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
};