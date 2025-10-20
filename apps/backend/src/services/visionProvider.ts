export interface DetectedFoodItem {
  label: string
  calories: number
  confidence: number
}

export interface VisionProvider {
  detectFromImage(input: { imageUrl?: string; base64?: string }): Promise<DetectedFoodItem[]>
}

export class DummyVisionProvider implements VisionProvider {
  async detectFromImage(): Promise<DetectedFoodItem[]> {
    return [
      { label: 'Grilled Chicken', calories: 250, confidence: 0.92 },
      { label: 'Steamed Broccoli', calories: 55, confidence: 0.86 },
      { label: 'Rice (1 cup)', calories: 200, confidence: 0.78 },
    ]
  }
}
