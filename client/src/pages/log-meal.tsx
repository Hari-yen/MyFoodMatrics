import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Camera, Scan, Mic, Edit3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface MealAnalysis {
  ingredients: Array<{ name: string; quantity?: string; confidence: number }>;
  estimatedNutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber?: number;
  };
  mealName: string;
  description: string;
  nutritionScore: number;
}

export default function LogMeal() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeMethod, setActiveMethod] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [manualEntry, setManualEntry] = useState({
    name: '',
    description: '',
    mealType: 'lunch' as 'breakfast' | 'lunch' | 'dinner' | 'snack',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: ''
  });

  const logMealMutation = useMutation({
    mutationFn: async (mealData: any) => {
      return await apiRequest('POST', '/api/meals/log', mealData);
    },
    onSuccess: () => {
      toast({
        title: "Meal Logged Successfully!",
        description: "Your meal has been added to today's nutrition tracking.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/today'] });
      setAnalysis(null);
      setManualEntry({
        name: '',
        description: '',
        mealType: 'lunch',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        fiber: ''
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to Log Meal",
        description: error.message,
      });
    }
  });

  const handlePhotoCapture = () => {
    // In a real app, this would open the camera
    toast({
      title: "Camera Feature",
      description: "Photo capture would be implemented using React Native Camera API.",
    });
  };

  const handleBarcodeScanner = () => {
    toast({
      title: "Barcode Scanner",
      description: "Barcode scanning would be implemented using a barcode scanning library.",
    });
  };

  const handleVoiceInput = () => {
    toast({
      title: "Voice Input",
      description: "Voice recording would be implemented using speech-to-text APIs.",
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const mealData = {
      name: manualEntry.name,
      description: manualEntry.description,
      mealType: manualEntry.mealType,
      calories: Number(manualEntry.calories),
      protein: Number(manualEntry.protein),
      carbs: Number(manualEntry.carbs),
      fat: Number(manualEntry.fat),
      fiber: Number(manualEntry.fiber) || 0,
      ingredients: [],
      micronutrients: {},
    };

    logMealMutation.mutate(mealData);
  };

  const handleSaveMeal = () => {
    if (!analysis) return;

    const mealData = {
      name: analysis.mealName,
      description: analysis.description,
      mealType: 'lunch', // Default, could be selected by user
      calories: analysis.estimatedNutrition.calories,
      protein: analysis.estimatedNutrition.protein,
      carbs: analysis.estimatedNutrition.carbs,
      fat: analysis.estimatedNutrition.fat,
      fiber: analysis.estimatedNutrition.fiber || 0,
      ingredients: analysis.ingredients,
      micronutrients: {},
    };

    logMealMutation.mutate(mealData);
  };

  return (
    <div className="p-4 space-y-6" data-testid="log-meal-page">
      <h2 className="text-xl font-bold text-foreground">Log Your Meal</h2>
      
      {/* Logging Options */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="default"
          className="p-4 h-auto flex flex-col items-center space-y-2"
          onClick={handlePhotoCapture}
          data-testid="button-camera"
        >
          <Camera className="w-6 h-6" />
          <span className="text-sm font-medium">Photo</span>
        </Button>
        
        <Button
          variant="secondary"
          className="p-4 h-auto flex flex-col items-center space-y-2"
          onClick={handleBarcodeScanner}
          data-testid="button-barcode"
        >
          <Scan className="w-6 h-6" />
          <span className="text-sm font-medium">Barcode</span>
        </Button>
        
        <Button
          variant="secondary"
          className="p-4 h-auto flex flex-col items-center space-y-2"
          onClick={handleVoiceInput}
          data-testid="button-voice"
        >
          <Mic className="w-6 h-6" />
          <span className="text-sm font-medium">Voice</span>
        </Button>
        
        <Button
          variant="secondary"
          className="p-4 h-auto flex flex-col items-center space-y-2"
          onClick={() => setActiveMethod('manual')}
          data-testid="button-manual"
        >
          <Edit3 className="w-6 h-6" />
          <span className="text-sm font-medium">Manual</span>
        </Button>
      </div>

      {/* Manual Entry Form */}
      {activeMethod === 'manual' && (
        <Card>
          <CardHeader>
            <CardTitle>Manual Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <Label htmlFor="meal-name">Meal Name</Label>
                <Input
                  id="meal-name"
                  value={manualEntry.name}
                  onChange={(e) => setManualEntry(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Grilled Chicken Salad"
                  required
                  data-testid="input-meal-name"
                />
              </div>

              <div>
                <Label htmlFor="meal-type">Meal Type</Label>
                <Select 
                  value={manualEntry.mealType} 
                  onValueChange={(value: any) => setManualEntry(prev => ({ ...prev, mealType: value }))}
                >
                  <SelectTrigger data-testid="select-meal-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="breakfast">Breakfast</SelectItem>
                    <SelectItem value="lunch">Lunch</SelectItem>
                    <SelectItem value="dinner">Dinner</SelectItem>
                    <SelectItem value="snack">Snack</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={manualEntry.description}
                  onChange={(e) => setManualEntry(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your meal..."
                  data-testid="input-meal-description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="calories">Calories</Label>
                  <Input
                    id="calories"
                    type="number"
                    value={manualEntry.calories}
                    onChange={(e) => setManualEntry(prev => ({ ...prev, calories: e.target.value }))}
                    placeholder="450"
                    required
                    data-testid="input-calories"
                  />
                </div>
                
                <div>
                  <Label htmlFor="protein">Protein (g)</Label>
                  <Input
                    id="protein"
                    type="number"
                    value={manualEntry.protein}
                    onChange={(e) => setManualEntry(prev => ({ ...prev, protein: e.target.value }))}
                    placeholder="25"
                    required
                    data-testid="input-protein"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="carbs">Carbs (g)</Label>
                  <Input
                    id="carbs"
                    type="number"
                    value={manualEntry.carbs}
                    onChange={(e) => setManualEntry(prev => ({ ...prev, carbs: e.target.value }))}
                    placeholder="35"
                    required
                    data-testid="input-carbs"
                  />
                </div>
                
                <div>
                  <Label htmlFor="fat">Fat (g)</Label>
                  <Input
                    id="fat"
                    type="number"
                    value={manualEntry.fat}
                    onChange={(e) => setManualEntry(prev => ({ ...prev, fat: e.target.value }))}
                    placeholder="15"
                    required
                    data-testid="input-fat"
                  />
                </div>
                
                <div>
                  <Label htmlFor="fiber">Fiber (g)</Label>
                  <Input
                    id="fiber"
                    type="number"
                    value={manualEntry.fiber}
                    onChange={(e) => setManualEntry(prev => ({ ...prev, fiber: e.target.value }))}
                    placeholder="8"
                    data-testid="input-fiber"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={logMealMutation.isPending}
                data-testid="button-save-manual-meal"
              >
                {logMealMutation.isPending ? 'Saving...' : 'Save Meal'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Recent Meal Analysis Demo */}
      {analysis && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Analyzed Meal</CardTitle>
              <span className="text-xs bg-chart-1/10 text-chart-1 px-2 py-1 rounded-full">
                Score: {analysis.nutritionScore}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4 mb-4">
              <div className="w-20 h-20 bg-gradient-chart rounded-lg flex items-center justify-center">
                <span className="text-2xl">🍽️</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">{analysis.mealName}</h4>
                <p className="text-sm text-muted-foreground mb-2">{analysis.description}</p>
                <div className="flex space-x-4 text-xs">
                  <span className="text-chart-1 font-medium">
                    {analysis.estimatedNutrition.calories} kcal
                  </span>
                  <span className="text-chart-2 font-medium">
                    {analysis.estimatedNutrition.protein}g protein
                  </span>
                  <span className="text-chart-3 font-medium">
                    {analysis.estimatedNutrition.fat}g fat
                  </span>
                </div>
              </div>
            </div>

            {/* Nutrition Details Accordion */}
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="ingredients">
                <AccordionTrigger>Ingredients</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2">
                    {analysis.ingredients.map((ingredient, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{ingredient.name}</span>
                        <span className="text-muted-foreground">
                          {ingredient.quantity} ({Math.round(ingredient.confidence * 100)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="nutrition">
                <AccordionTrigger>Detailed Nutrition</AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span>Calories:</span>
                      <span className="float-right font-medium">{analysis.estimatedNutrition.calories}</span>
                    </div>
                    <div>
                      <span>Protein:</span>
                      <span className="float-right font-medium">{analysis.estimatedNutrition.protein}g</span>
                    </div>
                    <div>
                      <span>Carbs:</span>
                      <span className="float-right font-medium">{analysis.estimatedNutrition.carbs}g</span>
                    </div>
                    <div>
                      <span>Fat:</span>
                      <span className="float-right font-medium">{analysis.estimatedNutrition.fat}g</span>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Button 
              onClick={handleSaveMeal}
              className="w-full"
              disabled={logMealMutation.isPending}
              data-testid="button-save-analyzed-meal"
            >
              {logMealMutation.isPending ? 'Saving...' : 'Save Meal (+25 XP)'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
