import type { JSX } from "react"
import { WalkIcon, RunIcon, BreatheIcon, ClockIcon, LeafIcon, WheelIcon, MapPinIcon } from "./components/icons"

export interface QuizOption {
  value: string
  icon: JSX.Element
}

export interface QuizQuestion {
  key: "activity_choice" | "available_time" | "mobility_option"
  title: string
  options: QuizOption[]
}

const ic = (el: JSX.Element) => el

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    key: "activity_choice",
    title: "Which activity do you feel like doing now?",
    options: [
      { value: "Walk to energyze", icon: ic(<WalkIcon size={22} />) },
      { value: "Run to relax", icon: ic(<RunIcon size={22} />) },
      { value: "Swim to refresh", icon: ic(<BreatheIcon size={22} />) },
      { value: "Bike to feel the wind", icon: ic(<WheelIcon size={22} />) },
    ],
  },
  {
    key: "available_time",
    title: "How much time do you have?",
    options: [
      { value: "10 min - Soul Reset", icon: ic(<ClockIcon size={22} />) },
      { value: "30 min - Body Activation", icon: ic(<ClockIcon size={22} />) },
      { value: "1h - Energy Escape", icon: ic(<ClockIcon size={22} />) },
      { value: "8h - Outdoor Adventure", icon: ic(<LeafIcon size={22} />) },
    ],
  },
  {
    key: "mobility_option",
    title: "How can you move?",
    options: [
      { value: "Walking", icon: ic(<WalkIcon size={22} />) },
      { value: "Car", icon: ic(<WheelIcon size={22} />) },
      { value: "Public Transport", icon: ic(<MapPinIcon size={22} />) },
      { value: "Bicycle", icon: ic(<WheelIcon size={22} />) },
    ],
  },
]

export const FIXED_STARTING_POINT = "Via Vizioli 1, Colledimezzo, Italy"
