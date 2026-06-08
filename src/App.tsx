import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  Activity,
  BarChart3,
  CalendarDays,
  Download,
  Dumbbell,
  FileText,
  Flame,
  HeartPulse,
  Printer,
  Scale,
  Target,
  Utensils,
  type LucideIcon,
  ChevronDown,
  ChevronUp,
  Zap,
  TrendingDown,
  Droplets,
  Save,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Profile = {
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  height: number;
  currentWeight: number;
  goalWeight: number;
  fitnessLevel: string;
  activityLevel: string;
  workoutDays: number;
  sleepHours: number;
  waterIntake: number;
  fitnessGoal: string;
  neck: number;
  waist: number;
  hip: number;
};

type ProgressEntry = {
  week: string;
  weight: number;
  bodyFat: number;
  calories: number;
  workouts: number;
  squat: number;
  bench: number;
  deadlift: number;
};

type Food = {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

const defaultProfile: Profile = {
  name: "",
  age: 25,
  gender: "Male",
  height: 170,
  currentWeight: 75,
  goalWeight: 70,
  fitnessLevel: "Beginner",
  activityLevel: "Moderate",
  workoutDays: 4,
  sleepHours: 7,
  waterIntake: 3,
  fitnessGoal: "",
  neck: 35,
  waist: 80,
  hip: 90,
};

const defaultProgress: ProgressEntry[] = [
  { week: "W1", weight: 84, bodyFat: 26, calories: 2300, workouts: 3, squat: 60, bench: 45, deadlift: 80 },
  { week: "W2", weight: 83.4, bodyFat: 25.5, calories: 2220, workouts: 4, squat: 65, bench: 47.5, deadlift: 85 },
  { week: "W3", weight: 82.7, bodyFat: 24.9, calories: 2180, workouts: 5, squat: 70, bench: 50, deadlift: 90 },
  { week: "W4", weight: 82.1, bodyFat: 24.2, calories: 2140, workouts: 5, squat: 72.5, bench: 52.5, deadlift: 95 },
  { week: "W5", weight: 81.4, bodyFat: 23.7, calories: 2110, workouts: 4, squat: 75, bench: 55, deadlift: 100 },
  { week: "W6", weight: 80.8, bodyFat: 23.1, calories: 2080, workouts: 5, squat: 80, bench: 57.5, deadlift: 105 },
];

const workouts = [
  {
    day: "Monday",
    split: "Upper Strength",
    focus: "Chest, back, shoulders",
    color: "#22d3ee",
    exercises: [
      ["Barbell Bench Press","4","5-7","120s","Chest","Triceps, shoulders","Barbell, bench","Brace, lower to mid-chest, press with controlled speed.","Dumbbell Press"],
      ["Bent Over Row","4","6-8","90s","Lats","Rear delts, biceps","Barbell","Hinge at hips, keep spine long, row toward lower ribs.","Cable Row"],
      ["Overhead Press","3","6-8","90s","Shoulders","Triceps, core","Barbell","Squeeze glutes, press overhead without leaning back.","Machine Shoulder Press"],
      ["Lat Pulldown","3","8-10","75s","Lats","Biceps","Lat machine","Drive elbows down and pause at upper chest.","Assisted Pull-up"],
    ],
  },
  {
    day: "Tuesday",
    split: "Lower Strength",
    focus: "Quads, hamstrings, glutes",
    color: "#a3e635",
    exercises: [
      ["Back Squat","4","5-7","150s","Quads","Glutes, core","Barbell, rack","Descend under control, push floor away, keep knees tracking.","Leg Press"],
      ["Romanian Deadlift","3","6-8","120s","Hamstrings","Glutes, back","Barbell","Soft knees, hips back, stop when hamstrings are loaded.","Dumbbell RDL"],
      ["Leg Press","3","10-12","90s","Quads","Glutes","Leg press","Use full foot pressure and avoid locking knees.","Goblet Squat"],
      ["Standing Calf Raise","4","10-15","60s","Calves","Ankles","Machine","Pause at the top and control the stretch.","Seated Calf Raise"],
    ],
  },
  {
    day: "Wednesday",
    split: "Zone 2 + Core",
    focus: "Conditioning and trunk",
    color: "#f97316",
    exercises: [
      ["Treadmill Incline Walk","1","30 min","steady","Heart","Calves, glutes","Treadmill","Keep nasal breathing possible and posture tall.","Rowing Machine"],
      ["Cable Crunch","3","12-15","60s","Abs","Hip flexors","Cable","Round ribs toward pelvis without yanking arms.","Weighted Crunch"],
      ["Pallof Press","3","10/side","45s","Core","Obliques","Cable or band","Resist rotation and lock ribs down.","Side Plank"],
    ],
  },
  {
    day: "Thursday",
    split: "Push Hypertrophy",
    focus: "Chest, delts, triceps",
    color: "#e879f9",
    exercises: [
      ["Incline Dumbbell Press","4","8-12","75s","Upper chest","Triceps","Dumbbells, bench","Use a slight arch and squeeze at the top.","Smith Incline Press"],
      ["Cable Fly","3","12-15","60s","Chest","Front delts","Cable machine","Bring hands together with elbows softly bent.","Pec Deck"],
      ["Lateral Raise","4","12-20","45s","Side delts","Traps","Dumbbells","Lead with elbows and stop at shoulder height.","Cable Lateral Raise"],
      ["Rope Pressdown","3","10-15","60s","Triceps","Forearms","Cable","Pin elbows and spread rope at lockout.","Overhead Extension"],
    ],
  },
  {
    day: "Friday",
    split: "Pull + Legs Hypertrophy",
    focus: "Back, biceps, posterior chain",
    color: "#fb7185",
    exercises: [
      ["Seated Cable Row","4","8-12","75s","Mid back","Biceps","Cable row","Pull elbows behind torso and pause.","Chest Supported Row"],
      ["Hamstring Curl","3","10-15","60s","Hamstrings","Calves","Machine","Curl smoothly and control the eccentric.","Stability Ball Curl"],
      ["Bulgarian Split Squat","3","8-10/leg","90s","Quads","Glutes","Bench, dumbbells","Keep torso tall and front foot planted.","Walking Lunge"],
      ["Dumbbell Curl","3","10-12","60s","Biceps","Forearms","Dumbbells","Curl without swinging and rotate palms up.","Cable Curl"],
    ],
  },
];

const equipment = [
  {
    name: "Barbell",
    purpose: "Heavy compound lifts and progressive overload.",
    usage: "Grip evenly, brace hard, and use safeties for squats and presses.",
    muscles: "Chest, legs, back, shoulders",
    icon: "barbell",
  },
  {
    name: "Dumbbells",
    purpose: "Unilateral strength, hypertrophy, and joint-friendly pressing.",
    usage: "Move through a controlled range and match both sides.",
    muscles: "Chest, arms, shoulders, legs",
    icon: "dumbbells",
  },
  {
    name: "Bench",
    purpose: "Pressing, rows, split squats, and supported accessories.",
    usage: "Set incline safely and keep feet planted when pressing.",
    muscles: "Chest, back, glutes",
    icon: "bench",
  },
  {
    name: "Smith Machine",
    purpose: "Guided squats, presses, calf raises, and controlled overload.",
    usage: "Place feet to match the fixed path and avoid twisting.",
    muscles: "Quads, chest, shoulders",
    icon: "smith",
  },
  {
    name: "Cable Machine",
    purpose: "Constant-tension rows, flys, curls, pressdowns, and core work.",
    usage: "Set pulley height before loading and keep cable path clean.",
    muscles: "Full body",
    icon: "cable",
  },
  {
    name: "Lat Pulldown",
    purpose: "Vertical pulling strength and back width.",
    usage: "Lock thighs, pull elbows down, and avoid leaning far back.",
    muscles: "Lats, biceps",
    icon: "latpulldown",
  },
  {
    name: "Leg Press",
    purpose: "High-volume quad and glute training.",
    usage: "Keep hips down, knees tracking, and feet flat.",
    muscles: "Quads, glutes, hamstrings",
    icon: "legpress",
  },
  {
    name: "Chest Press",
    purpose: "Stable chest pressing with reduced setup demand.",
    usage: "Adjust seat so handles align near mid-chest.",
    muscles: "Chest, triceps",
    icon: "chestpress",
  },
  {
    name: "Treadmill",
    purpose: "Walking, intervals, and calorie expenditure.",
    usage: "Start slow, use incline for intensity, and maintain posture.",
    muscles: "Heart, calves, glutes",
    icon: "treadmill",
  },
  {
    name: "Rowing Machine",
    purpose: "Low-impact conditioning with posterior-chain demand.",
    usage: "Drive legs first, swing torso, then pull arms.",
    muscles: "Back, legs, heart",
    icon: "rowing",
  },
  {
    name: "Kettlebells",
    purpose: "Swings, carries, goblet squats, and conditioning circuits.",
    usage: "Hinge sharply and keep the bell close during transitions.",
    muscles: "Glutes, core, shoulders",
    icon: "kettlebell",
  },
  {
    name: "Resistance Bands",
    purpose: "Warmups, mobility, assisted reps, and travel workouts.",
    usage: "Anchor securely and avoid overstretching damaged bands.",
    muscles: "Shoulders, hips, back",
    icon: "bands",
  },
];

const regularFoods: Food[] = [
  { name: "Rice", calories: 130, protein: 2.7, carbs: 28, fats: 0.3 },
  { name: "Paneer", calories: 265, protein: 18, carbs: 3, fats: 20 },
  { name: "Milk", calories: 61, protein: 3.2, carbs: 4.8, fats: 3.3 },
  { name: "Curd", calories: 98, protein: 11, carbs: 3.4, fats: 4.3 },
  { name: "Oats", calories: 389, protein: 16.9, carbs: 66, fats: 6.9 },
  { name: "Whey Protein", calories: 120, protein: 24, carbs: 3, fats: 1.5 },
  { name: "Dry Fruits", calories: 607, protein: 20, carbs: 21, fats: 54 },
  { name: "Omega-3 Capsules", calories: 10, protein: 0, carbs: 0, fats: 1 },
  { name: "Creatine", calories: 0, protein: 0, carbs: 0, fats: 0 },
  { name: "Soya Chunks", calories: 345, protein: 52, carbs: 33, fats: 0.5 },
  { name: "Vegetable Curries", calories: 110, protein: 3, carbs: 12, fats: 6 },
  { name: "Dal", calories: 116, protein: 9, carbs: 20, fats: 0.4 },
  { name: "Sambar", calories: 76, protein: 3.5, carbs: 12, fats: 2 },
];

const occasionalFoods: Food[] = [
  { name: "Ragi", calories: 336, protein: 7.3, carbs: 72, fats: 1.3 },
  { name: "Jowar", calories: 329, protein: 10.4, carbs: 72, fats: 3.1 },
  { name: "Chapati", calories: 120, protein: 3.5, carbs: 18, fats: 3.7 },
  { name: "Roti", calories: 110, protein: 3, carbs: 18, fats: 3 },
  { name: "Butter", calories: 717, protein: 0.9, carbs: 0.1, fats: 81 },
  { name: "Ghee", calories: 900, protein: 0, carbs: 0, fats: 100 },
  { name: "Brown Rice", calories: 123, protein: 2.7, carbs: 26, fats: 1 },
  { name: "Poha", calories: 130, protein: 2.5, carbs: 23, fats: 3 },
  { name: "Idli", calories: 58, protein: 2, carbs: 12, fats: 0.4 },
  { name: "Dosa", calories: 133, protein: 3.9, carbs: 18, fats: 5 },
];

const nav: Array<[string, string, LucideIcon]> = [
  ["profile", "Profile", HeartPulse],
  ["saved-profiles", "Saved Profiles", UserPlus],
  ["workouts", "Workouts", Dumbbell],
  ["equipment", "Equipment", Activity],
  ["calculators", "Calculators", Scale],
  ["nutrition", "Nutrition", Utensils],
  ["progress", "Progress", BarChart3],
];

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

const round = (n: number, d = 1) => Number.isFinite(n) ? Number(n.toFixed(d)) : 0;
const bmi = (p: Profile) => p.currentWeight / (p.height / 100) ** 2;
const bmr = (p: Profile) => 10 * p.currentWeight + 6.25 * p.height - 5 * p.age + (p.gender === "Female" ? -161 : 5);
const activityFactor = (level: string) => ({ Low: 1.35, Moderate: 1.55, High: 1.75, Athlete: 1.9 }[level] ?? 1.55);
const bodyFat = (p: Profile) => {
  const h = p.height;
  if (p.gender === "Female") return 495 / (1.29579 - 0.35004 * Math.log10(p.waist + p.hip - p.neck) + 0.221 * Math.log10(h)) - 450;
  return 495 / (1.0324 - 0.19077 * Math.log10(p.waist - p.neck) + 0.15456 * Math.log10(h)) - 450;
};

// ─── Equipment SVG illustrations ───────────────────────────────────────────
function EquipmentSVG({ icon }: { icon: string }) {
  const svgs: Record<string, React.ReactElement> = {
    barbell: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="20" y="62" width="30" height="16" rx="4" fill="#1e3a4a" stroke="#22d3ee" strokeWidth="1.5"/>
        <rect x="50" y="55" width="18" height="30" rx="4" fill="#22d3ee" opacity=".9"/>
        <rect x="68" y="60" width="6" height="20" rx="2" fill="#22d3ee" opacity=".5"/>
        <rect x="74" y="64" width="132" height="12" rx="3" fill="#1e3a5a"/>
        <rect x="74" y="66" width="132" height="8" rx="2" fill="url(#barG)"/>
        <rect x="206" y="60" width="6" height="20" rx="2" fill="#22d3ee" opacity=".5"/>
        <rect x="212" y="55" width="18" height="30" rx="4" fill="#22d3ee" opacity=".9"/>
        <rect x="230" y="62" width="30" height="16" rx="4" fill="#1e3a4a" stroke="#22d3ee" strokeWidth="1.5"/>
        <defs><linearGradient id="barG" x1="74" y1="66" x2="206" y2="74" gradientUnits="userSpaceOnUse"><stop stopColor="#374151"/><stop offset="0.5" stopColor="#6b7280"/><stop offset="1" stopColor="#374151"/></linearGradient></defs>
        <circle cx="140" cy="100" r="3" fill="#22d3ee" opacity=".4"/>
        <text x="140" y="30" textAnchor="middle" fill="#22d3ee" fontSize="11" fontWeight="700" opacity=".9" fontFamily="monospace">BARBELL</text>
      </svg>
    ),
    dumbbells: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <g transform="translate(30,45)">
          <rect x="0" y="12" width="14" height="26" rx="3" fill="#a3e635" opacity=".85"/>
          <rect x="14" y="18" width="5" height="14" rx="2" fill="#a3e63577"/>
          <rect x="19" y="21" width="42" height="8" rx="2" fill="#1e3a2a"/>
          <rect x="19" y="22" width="42" height="6" rx="2" fill="#374151"/>
          <rect x="61" y="18" width="5" height="14" rx="2" fill="#a3e63577"/>
          <rect x="66" y="12" width="14" height="26" rx="3" fill="#a3e635" opacity=".85"/>
        </g>
        <g transform="translate(160,45)">
          <rect x="0" y="12" width="14" height="26" rx="3" fill="#22d3ee" opacity=".85"/>
          <rect x="14" y="18" width="5" height="14" rx="2" fill="#22d3ee44"/>
          <rect x="19" y="21" width="42" height="8" rx="2" fill="#1e2a3a"/>
          <rect x="19" y="22" width="42" height="6" rx="2" fill="#374151"/>
          <rect x="61" y="18" width="5" height="14" rx="2" fill="#22d3ee44"/>
          <rect x="66" y="12" width="14" height="26" rx="3" fill="#22d3ee" opacity=".85"/>
        </g>
        <text x="140" y="118" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">DUMBBELLS</text>
      </svg>
    ),
    bench: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="40" y="48" width="200" height="28" rx="8" fill="#1e3040" stroke="#f97316" strokeWidth="1.5"/>
        <rect x="46" y="52" width="188" height="20" rx="6" fill="#2d4060"/>
        <rect x="55" y="54" width="170" height="16" rx="5" fill="#f9731620" stroke="#f97316" strokeWidth="0.5"/>
        <rect x="60" y="76" width="14" height="36" rx="3" fill="#374151" stroke="#f97316" strokeWidth="1"/>
        <rect x="57" y="108" width="20" height="6" rx="2" fill="#f97316" opacity=".7"/>
        <rect x="206" y="76" width="14" height="36" rx="3" fill="#374151" stroke="#f97316" strokeWidth="1"/>
        <rect x="203" y="108" width="20" height="6" rx="2" fill="#f97316" opacity=".7"/>
        <rect x="95" y="76" width="10" height="26" rx="3" fill="#374151"/>
        <rect x="175" y="76" width="10" height="26" rx="3" fill="#374151"/>
        <text x="140" y="30" textAnchor="middle" fill="#f97316" fontSize="11" fontWeight="700" opacity=".9" fontFamily="monospace">BENCH</text>
      </svg>
    ),
    smith: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="45" y="18" width="8" height="110" rx="3" fill="#374151" stroke="#e879f9" strokeWidth="1"/>
        <rect x="227" y="18" width="8" height="110" rx="3" fill="#374151" stroke="#e879f9" strokeWidth="1"/>
        <rect x="53" y="20" width="174" height="5" rx="2" fill="#e879f9" opacity=".4"/>
        <rect x="40" y="58" width="18" height="24" rx="4" fill="#e879f920" stroke="#e879f9" strokeWidth="1.5"/>
        <rect x="222" y="58" width="18" height="24" rx="4" fill="#e879f920" stroke="#e879f9" strokeWidth="1.5"/>
        <rect x="58" y="64" width="164" height="12" rx="3" fill="url(#smG)"/>
        <rect x="58" y="66" width="164" height="8" rx="2" fill="#374151" opacity=".8"/>
        <defs><linearGradient id="smG" x1="58" y1="64" x2="222" y2="76" gradientUnits="userSpaceOnUse"><stop stopColor="#4b5563"/><stop offset="0.5" stopColor="#9ca3af"/><stop offset="1" stopColor="#4b5563"/></linearGradient></defs>
        <text x="140" y="115" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">SMITH MACHINE</text>
      </svg>
    ),
    cable: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="100" y="15" width="80" height="110" rx="8" fill="#0f1f30" stroke="#22d3ee" strokeWidth="1.5"/>
        <rect x="108" y="22" width="64" height="96" rx="6" fill="#0d1825"/>
        <circle cx="140" cy="70" r="28" fill="#0f1f35" stroke="#22d3ee" strokeWidth="1.5"/>
        <circle cx="140" cy="70" r="20" fill="#0d1825" stroke="#22d3ee40" strokeWidth="1"/>
        <circle cx="140" cy="70" r="8" fill="#22d3ee" opacity=".6"/>
        <line x1="140" y1="20" x2="60" y2="40" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" opacity=".7"/>
        <line x1="140" y1="120" x2="60" y2="100" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" opacity=".7"/>
        <circle cx="58" cy="40" r="5" fill="#22d3ee" opacity=".8"/>
        <circle cx="58" cy="100" r="5" fill="#22d3ee" opacity=".8"/>
        <text x="140" y="128" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">CABLE MACHINE</text>
      </svg>
    ),
    latpulldown: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="120" y="12" width="40" height="10" rx="3" fill="#a3e635" opacity=".7"/>
        <path d="M140 22 L90 50 L80 50" stroke="#a3e635" strokeWidth="2" strokeLinecap="round" opacity=".8"/>
        <path d="M140 22 L190 50 L200 50" stroke="#a3e635" strokeWidth="2" strokeLinecap="round" opacity=".8"/>
        <rect x="72" y="46" width="16" height="8" rx="3" fill="#a3e635" opacity=".9"/>
        <rect x="192" y="46" width="16" height="8" rx="3" fill="#a3e635" opacity=".9"/>
        <rect x="120" y="22" width="40" height="80" rx="4" fill="#1e3a20" stroke="#a3e63540" strokeWidth="1"/>
        <rect x="115" y="96" width="50" height="8" rx="2" fill="#1e3a20" stroke="#a3e635" strokeWidth="1"/>
        <rect x="100" y="100" width="80" height="5" rx="2" fill="#374151"/>
        <text x="140" y="122" textAnchor="middle" fill="#a3e635" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">LAT PULLDOWN</text>
      </svg>
    ),
    legpress: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="40" y="60" width="120" height="55" rx="8" fill="#0f1f30" stroke="#fb7185" strokeWidth="1.5"/>
        <rect x="48" y="68" width="104" height="39" rx="6" fill="#0d1825"/>
        <rect x="50" y="70" width="100" height="35" rx="5" fill="#1a2535"/>
        <path d="M160 87 L220 55 L235 60 L175 92 Z" fill="#1e2a3a" stroke="#fb7185" strokeWidth="1.5"/>
        <rect x="218" y="48" width="10" height="28" rx="3" fill="#374151" stroke="#fb718560" strokeWidth="1"/>
        <rect x="44" y="112" width="16" height="18" rx="3" fill="#374151"/>
        <rect x="136" y="112" width="16" height="18" rx="3" fill="#374151"/>
        <text x="100" y="28" textAnchor="middle" fill="#fb7185" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">LEG PRESS</text>
      </svg>
    ),
    chestpress: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="90" y="25" width="100" height="90" rx="10" fill="#0f1f30" stroke="#22d3ee" strokeWidth="1.5"/>
        <rect x="98" y="33" width="84" height="74" rx="8" fill="#0d1825"/>
        <circle cx="140" cy="70" r="25" fill="#1a2535" stroke="#22d3ee40" strokeWidth="1"/>
        <circle cx="140" cy="70" r="16" fill="#0f1a28"/>
        <circle cx="140" cy="70" r="6" fill="#22d3ee" opacity=".5"/>
        <path d="M90 70 L60 60 L55 70 L60 80 L90 70" fill="#1e3040" stroke="#22d3ee" strokeWidth="1"/>
        <path d="M190 70 L220 60 L225 70 L220 80 L190 70" fill="#1e3040" stroke="#22d3ee" strokeWidth="1"/>
        <text x="140" y="128" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">CHEST PRESS</text>
      </svg>
    ),
    treadmill: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <rect x="40" y="75" width="200" height="30" rx="8" fill="#1a2535" stroke="#f97316" strokeWidth="1.5"/>
        <rect x="48" y="80" width="184" height="20" rx="5" fill="#0f1520"/>
        {[0,1,2,3,4,5,6,7,8,9].map(i => (
          <line key={i} x1={56+i*18} y1="80" x2={56+i*18} y2="100" stroke="#f97316" strokeWidth="1" opacity=".3"/>
        ))}
        <rect x="55" y="82" width="170" height="16" rx="4" fill="#f9731610"/>
        <rect x="85" y="30" width="8" height="50" rx="3" fill="#374151" stroke="#f97316" strokeWidth="1"/>
        <rect x="187" y="30" width="8" height="50" rx="3" fill="#374151" stroke="#f97316" strokeWidth="1"/>
        <rect x="80" y="26" width="120" height="10" rx="4" fill="#1e3040" stroke="#f97316" strokeWidth="1"/>
        <rect x="90" y="29" width="100" height="5" rx="2" fill="#f97316" opacity=".3"/>
        <rect x="38" y="102" width="10" height="20" rx="3" fill="#374151"/>
        <rect x="232" y="102" width="10" height="20" rx="3" fill="#374151"/>
        <text x="140" y="17" textAnchor="middle" fill="#f97316" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">TREADMILL</text>
      </svg>
    ),
    rowing: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <path d="M30 95 Q80 85 140 80 Q200 75 250 65" stroke="#22d3ee" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <rect x="100" y="75" width="80" height="18" rx="8" fill="#1e3040" stroke="#22d3ee" strokeWidth="1"/>
        <rect x="108" y="79" width="64" height="10" rx="4" fill="#0d1825"/>
        <path d="M140 75 L140 50 L170 40" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="172" cy="39" r="5" fill="#22d3ee" opacity=".8"/>
        <rect x="30" y="95" width="16" height="25" rx="4" fill="#374151"/>
        <rect x="234" y="65" width="16" height="55" rx="4" fill="#374151"/>
        <line x1="30" y1="120" x2="250" y2="120" stroke="#374151" strokeWidth="3"/>
        <text x="140" y="130" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">ROWING MACHINE</text>
      </svg>
    ),
    kettlebell: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <path d="M100 70 Q80 50 90 30 Q100 15 140 15 Q180 15 190 30 Q200 50 180 70" stroke="#a3e635" strokeWidth="3" fill="#1e3a20" strokeLinecap="round"/>
        <circle cx="140" cy="95" r="38" fill="#1e3a20" stroke="#a3e635" strokeWidth="2"/>
        <circle cx="140" cy="95" r="28" fill="#0d1820" stroke="#a3e63540" strokeWidth="1"/>
        <text x="140" y="99" textAnchor="middle" fill="#a3e635" fontSize="11" fontWeight="900">32kg</text>
        <path d="M105 70 Q90 80 100 95" stroke="#a3e635" strokeWidth="1.5" fill="none" opacity=".5"/>
        <path d="M175 70 Q190 80 180 95" stroke="#a3e635" strokeWidth="1.5" fill="none" opacity=".5"/>
        <text x="140" y="130" textAnchor="middle" fill="#a3e635" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">KETTLEBELL</text>
      </svg>
    ),
    bands: (
      <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="140" rx="12" fill="#0d1520"/>
        <ellipse cx="140" cy="70" rx="90" ry="45" fill="none" stroke="#e879f9" strokeWidth="6" opacity=".7"/>
        <ellipse cx="140" cy="70" rx="70" ry="33" fill="none" stroke="#a3e635" strokeWidth="5" opacity=".6"/>
        <ellipse cx="140" cy="70" rx="50" ry="22" fill="none" stroke="#22d3ee" strokeWidth="4" opacity=".5"/>
        <circle cx="50" cy="70" r="7" fill="#e879f9" opacity=".8"/>
        <circle cx="230" cy="70" r="7" fill="#e879f9" opacity=".8"/>
        <text x="140" y="128" textAnchor="middle" fill="#e879f9" fontSize="10" fontWeight="700" opacity=".8" fontFamily="monospace">RESISTANCE BANDS</text>
      </svg>
    ),
  };
  return svgs[icon] || svgs["barbell"];
}

// ─── Components ──────────────────────────────────────────────────────────────
function GlassPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-white/[0.08] p-5 md:p-7 ${className}`} style={{ background: "linear-gradient(135deg,rgba(13,21,32,.9),rgba(9,14,22,.85))", backdropFilter: "blur(28px)" }}>
      {children}
    </section>
  );
}

const STAT_CONFIG: Record<string, { gradient: string; border: string; glow: string }> = {
  cyan: { gradient: "from-cyan-500/20 to-cyan-400/5", border: "border-cyan-400/30", glow: "#22d3ee" },
  lime: { gradient: "from-lime-500/20 to-lime-400/5", border: "border-lime-400/30", glow: "#a3e635" },
  orange: { gradient: "from-orange-500/20 to-orange-400/5", border: "border-orange-400/30", glow: "#f97316" },
  pink: { gradient: "from-pink-500/20 to-pink-400/5", border: "border-pink-400/30", glow: "#fb7185" },
};

function StatCard({ icon: Icon, label, value, tone = "cyan", delay = 0 }: { icon: LucideIcon; label: string; value: string; tone?: string; delay?: number }) {
  const cfg = STAT_CONFIG[tone] ?? STAT_CONFIG.cyan;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -3, scale: 1.02 }}
      className={`relative overflow-hidden rounded-2xl border p-5 ${cfg.border}`}
      style={{ background: `linear-gradient(135deg,rgba(13,21,32,.95),rgba(9,14,22,.9))` }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br opacity-70 ${cfg.gradient}`} />
      <div className="relative z-10 flex items-start gap-4">
        <div className="rounded-xl p-2.5" style={{ background: `${cfg.glow}22`, border: `1px solid ${cfg.glow}44` }}>
          <Icon size={20} style={{ color: cfg.glow }} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-white">{value}</p>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">{title}</h2>
      {subtitle && <p className="mt-1.5 text-sm text-slate-400 max-w-2xl leading-relaxed">{subtitle}</p>}
    </div>
  );
}

function ProgressBar({ value, color = "#22d3ee" }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-slate-800/80 overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, value)}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ background: `linear-gradient(90deg, ${color}cc, ${color})` }}
      />
    </div>
  );
}

function Chart({ title, children, color = "#22d3ee" }: { title: string; children: React.ReactElement; color?: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] p-5 overflow-hidden" style={{ background: "rgba(9,14,22,.9)" }}>
      <div className="mb-4 flex items-center gap-2">
        <div className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">{title}</h3>
      </div>
      <div className="h-64"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
    </div>
  );
}

type SavedProfile = {
  id: string;
  name: string;
  profile: Profile;
  selectedFoods: string[];
  foodGrams: Record<string, number>;
  progress: ProgressEntry[];
  createdAt: string;
};

export default function App() {
  const [profile, setProfile] = useState(() => readLocal("forgefit-profile", defaultProfile));
  const [selectedFoods, setSelectedFoods] = useState<string[]>(() => readLocal("forgefit-foods", ["Rice", "Paneer", "Dal", "Whey Protein"]));
  const [foodGrams, setFoodGrams] = useState<Record<string, number>>(() => readLocal("forgefit-foods-grams", {}));
  const [progress, setProgress] = useState(() => readLocal("forgefit-progress", defaultProgress));
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>(() => readLocal("forgefit-saved-profiles", []));
  const [active, setActive] = useState("profile");
  const [expandedWorkout, setExpandedWorkout] = useState<number | null>(0);
  const reportRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const { register, handleSubmit, reset } = useForm<Profile>({ defaultValues: profile });

  useEffect(() => localStorage.setItem("forgefit-profile", JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem("forgefit-foods", JSON.stringify(selectedFoods)), [selectedFoods]);
  useEffect(() => localStorage.setItem("forgefit-foods-grams", JSON.stringify(foodGrams)), [foodGrams]);
  useEffect(() => localStorage.setItem("forgefit-progress", JSON.stringify(progress)), [progress]);
  useEffect(() => localStorage.setItem("forgefit-saved-profiles", JSON.stringify(savedProfiles)), [savedProfiles]);
  useEffect(() => reset(profile), [profile, reset]);

  const metrics = useMemo(() => {
    const tdee = bmr(profile) * activityFactor(profile.activityLevel);
    const fat = Math.max(5, bodyFat(profile));
    const lbm = profile.currentWeight * (1 - fat / 100);
    const deficit = Math.max(300, tdee - 500);
    return {
      bmi: round(bmi(profile)),
      bmr: Math.round(bmr(profile)),
      tdee: Math.round(tdee),
      bodyFat: round(fat),
      lbm: round(lbm),
      idealWeight: round(22.5 * (profile.height / 100) ** 2),
      ffmi: round(lbm / (profile.height / 100) ** 2),
      protein: Math.round(profile.currentWeight * 1.9),
      water: round(profile.currentWeight * 0.04),
      calories: Math.round(deficit),
      deficit: Math.round(tdee - deficit),
      timeline: Math.max(1, Math.ceil(Math.abs(profile.currentWeight - profile.goalWeight) / 0.55)),
      progress: Math.min(100, Math.max(0, round(((defaultProfile.currentWeight - profile.currentWeight) / (defaultProfile.currentWeight - profile.goalWeight)) * 100, 0))),
    };
  }, [profile]);

  const allFoods = [...regularFoods, ...occasionalFoods];
  const chosenFoods = allFoods.filter((food) => selectedFoods.includes(food.name));
  const nutrition = chosenFoods.reduce(
    (sum, food) => {
      const grams = foodGrams[food.name] || 0; // Default to 0g if not specified
      const factor = grams / 100; // Scale factor based on grams (values are per 100g)
      return {
        calories: sum.calories + food.calories * factor,
        protein: sum.protein + food.protein * factor,
        carbs: sum.carbs + food.carbs * factor,
        fats: sum.fats + food.fats * factor,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const calculatorCards = [
    { label: "BMI", value: metrics.bmi, note: metrics.bmi < 25 ? "Healthy range" : "Aim for deficit", color: "#22d3ee", icon: Scale },
    { label: "BMR", value: `${metrics.bmr} kcal`, note: "Resting burn", color: "#a3e635", icon: Flame },
    { label: "TDEE", value: `${metrics.tdee} kcal`, note: "Maintenance calories", color: "#f97316", icon: Zap },
    { label: "Body Fat", value: `${metrics.bodyFat}%`, note: "Navy tape formula", color: "#fb7185", icon: TrendingDown },
    { label: "Lean Body Mass", value: `${metrics.lbm} kg`, note: "Fat-free tissue", color: "#22d3ee", icon: Activity },
    { label: "Ideal Weight", value: `${metrics.idealWeight} kg`, note: "BMI 22.5 target", color: "#a3e635", icon: Target },
    { label: "FFMI", value: metrics.ffmi, note: metrics.ffmi > 19 ? "Solid muscularity" : "Build patiently", color: "#f97316", icon: Dumbbell },
    { label: "Protein Target", value: `${metrics.protein}g`, note: "Daily recomposition", color: "#fb7185", icon: HeartPulse },
    { label: "Water Target", value: `${metrics.water} L`, note: "Hydration baseline", color: "#22d3ee", icon: Droplets },
    { label: "Fat-Loss Intake", value: `${metrics.calories} kcal`, note: "500 kcal below TDEE", color: "#a3e635", icon: Flame },
    { label: "Calorie Deficit", value: `${metrics.deficit} kcal`, note: "Conservative daily", color: "#f97316", icon: BarChart3 },
    { label: "Timeline", value: `${metrics.timeline} wks`, note: "At 0.55 kg/week", color: "#fb7185", icon: CalendarDays },
  ];

  const exportPdf = async () => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current, { backgroundColor: "#070b12", scale: 2 });
    const img = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const width = 190;
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(img, "PNG", 10, 10, width, Math.min(height, 277));
    pdf.save("forgefit-report.pdf");
  };

  const exportChart = async () => {
    if (!chartRef.current) return;
    const canvas = await html2canvas(chartRef.current, { backgroundColor: "#070b12", scale: 2 });
    const link = document.createElement("a");
    link.download = "forgefit-progress-charts.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const exportProfile = () => {
    const data = {
      profile,
      selectedFoods,
      foodGrams,
      progress,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.download = "forgefit-profile.json";
    link.href = URL.createObjectURL(blob);
    link.click();
  };

  const importProfile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (data.profile) setProfile(data.profile);
          if (data.selectedFoods) setSelectedFoods(data.selectedFoods);
          if (data.foodGrams) setFoodGrams(data.foodGrams);
          if (data.progress) setProgress(data.progress);
        } catch (err) {
          console.error("Failed to import profile:", err);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const saveCurrentProfile = (profileName: string) => {
    const newSavedProfile: SavedProfile = {
      id: Date.now().toString(),
      name: profileName,
      profile,
      selectedFoods,
      foodGrams,
      progress,
      createdAt: new Date().toISOString(),
    };
    setSavedProfiles([...savedProfiles, newSavedProfile]);
  };

  const loadSavedProfile = (savedProfile: SavedProfile) => {
    setProfile(savedProfile.profile);
    setSelectedFoods(savedProfile.selectedFoods);
    setFoodGrams(savedProfile.foodGrams);
    setProgress(savedProfile.progress);
    setActive("profile");
  };

  const deleteSavedProfile = (id: string) => {
    setSavedProfiles(savedProfiles.filter(p => p.id !== id));
  };

  const addProgressWeek = () => {
    const last = progress[progress.length - 1];
    setProgress([...progress, {
      week: `W${progress.length + 1}`,
      weight: round(Math.max(profile.goalWeight, last.weight - 0.45)),
      bodyFat: round(Math.max(10, last.bodyFat - 0.35)),
      calories: metrics.calories,
      workouts: profile.workoutDays,
      squat: last.squat + 2.5,
      bench: last.bench + 1.25,
      deadlift: last.deadlift + 2.5,
    }]);
  };

  const tooltipStyle = { backgroundColor: "#0d1a2e", border: "1px solid rgba(34,211,238,.25)", borderRadius: 8, color: "#e2e8f0", fontSize: 12 };

  return (
    <main className="min-h-screen text-slate-100" style={{ background: "#060b14" }}>
      {/* animated bg */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 40% at 5% 0%,rgba(34,211,238,.12),transparent),radial-gradient(ellipse 45% 35% at 95% 5%,rgba(163,230,53,.09),transparent),radial-gradient(ellipse 50% 50% at 50% 100%,rgba(249,115,22,.07),transparent),linear-gradient(160deg,#060b14 0%,#0a1220 50%,#060b14 100%)" }} />
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.03) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 lg:px-8">
        {/* ── Header ── */}
        <header className="sticky top-0 z-30 mb-6 rounded-2xl border border-white/[0.08] px-4 py-3" style={{ background: "rgba(6,11,20,.88)", backdropFilter: "blur(32px)" }}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="relative grid h-11 w-11 place-items-center rounded-xl" style={{ background: "linear-gradient(135deg,#22d3ee,#a3e635)" }}>
                <Dumbbell size={22} className="text-slate-900" />
              </div>
              <div>
                <h1 className="text-xl font-black text-white tracking-tight md:text-2xl">ForgeFit Planner</h1>
                <p className="text-xs text-slate-500">Strength · Fat Loss · Nutrition · Transformation</p>
              </div>
            </div>
            <nav className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
              {nav.map(([id, label, Icon]) => (
                <button
                  key={id as string}
                  onClick={() => setActive(id as string)}
                  className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${active === id ? "text-white" : "text-slate-400 hover:text-white"}`}
                  style={active === id
                    ? { background: "linear-gradient(135deg,rgba(34,211,238,.2),rgba(163,230,53,.12))", border: "1px solid rgba(34,211,238,.35)" }
                    : { background: "transparent", border: "1px solid transparent" }}
                >
                  {active === id && (
                    <motion.div layoutId="navPill" className="absolute inset-0 rounded-xl" style={{ background: "linear-gradient(135deg,rgba(34,211,238,.15),rgba(163,230,53,.1))", border: "1px solid rgba(34,211,238,.3)" }} transition={{ type: "spring", bounce: 0.2 }} />
                  )}
                  <Icon size={15} className="relative z-10" />
                  <span className="relative z-10 whitespace-nowrap">{label as string}</span>
                </button>
              ))}
            </nav>
          </div>
        </header>

        <div ref={reportRef} className="space-y-5">
          {/* ── Summary Stats ── */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Scale} label="Current Weight" value={`${profile.currentWeight} kg`} tone="cyan" delay={0} />
            <StatCard icon={Target} label="Goal Weight" value={`${profile.goalWeight} kg`} tone="lime" delay={0.06} />
            <StatCard icon={Flame} label="Fat-Loss Intake" value={`${metrics.calories} kcal`} tone="orange" delay={0.12} />
            <StatCard icon={CalendarDays} label="Training Days" value={`${profile.workoutDays}/week`} tone="pink" delay={0.18} />
          </div>

          {/* ── Profile ── */}
          <AnimatePresence mode="wait">
            {active === "profile" && (
              <motion.div key="profile" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <SectionHeader title="Profile Command Center" subtitle="Edit the inputs that drive training, nutrition, calculators, and all projections." />
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button onClick={() => setProfile(defaultProfile)} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 transition-all hover:border-cyan-400/40 hover:text-white">Reset</button>
                      <button onClick={exportProfile} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 transition-all hover:border-cyan-400/40 hover:text-white">Export</button>
                      <button onClick={importProfile} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 transition-all hover:border-cyan-400/40 hover:text-white">Import</button>
                    </div>
                  </div>
                  <form onSubmit={handleSubmit(setProfile)} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {[
                      { label: "Name", field: <input {...register("name")} placeholder="Enter your name" />, span: "md:col-span-2" },
                      { label: "Age", field: <input type="number" {...register("age", { valueAsNumber: true })} placeholder="25" /> },
                      { label: "Gender", field: <select {...register("gender")}><option>Male</option><option>Female</option><option>Other</option></select> },
                      { label: "Height (cm)", field: <input type="number" {...register("height", { valueAsNumber: true })} placeholder="170" /> },
                      { label: "Current Weight (kg)", field: <input type="number" step="0.1" {...register("currentWeight", { valueAsNumber: true })} placeholder="75" /> },
                      { label: "Goal Weight (kg)", field: <input type="number" step="0.1" {...register("goalWeight", { valueAsNumber: true })} placeholder="70" /> },
                      { label: "Fitness Level", field: <select {...register("fitnessLevel")}><option>Beginner</option><option>Beginner-to-Intermediate</option><option>Intermediate</option><option>Intermediate-to-Advanced</option><option>Advanced</option></select> },
                      { label: "Activity Level", field: <select {...register("activityLevel")}><option>Low</option><option>Moderate</option><option>High</option><option>Athlete</option></select> },
                      { label: "Workout Days / Week", field: <input type="number" min="1" max="7" {...register("workoutDays", { valueAsNumber: true })} placeholder="4" /> },
                      { label: "Sleep Hours", field: <input type="number" step="0.5" {...register("sleepHours", { valueAsNumber: true })} placeholder="7" /> },
                      { label: "Water Intake (L)", field: <input type="number" step="0.1" {...register("waterIntake", { valueAsNumber: true })} placeholder="3" /> },
                      { label: "Neck (cm)", field: <input type="number" {...register("neck", { valueAsNumber: true })} placeholder="35" /> },
                      { label: "Waist (cm)", field: <input type="number" {...register("waist", { valueAsNumber: true })} placeholder="80" /> },
                      { label: "Hip (cm)", field: <input type="number" {...register("hip", { valueAsNumber: true })} placeholder="90" /> },
                    ].map(({ label, field, span = "" }) => (
                      <label key={label} className={`field-group ${span}`}>
                        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">{label}</span>
                        {field}
                      </label>
                    ))}
                    <label className="field-group md:col-span-2 xl:col-span-4">
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">Fitness Goal</span>
                      <textarea rows={3} {...register("fitnessGoal")} placeholder="Example: Build muscle, lose fat, improve strength" />
                    </label>
                    <button className="md:col-span-2 xl:col-span-4 rounded-xl py-3 font-black text-slate-900 transition-all hover:opacity-90 active:scale-[.99]" style={{ background: "linear-gradient(135deg,#22d3ee,#a3e635)" }} type="submit">Save Profile</button>
                  </form>
                </GlassPanel>
              </motion.div>
            )}

            {/* ── Saved Profiles ── */}
            {active === "saved-profiles" && (
              <motion.div key="saved-profiles" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <SectionHeader title="Saved Profiles" subtitle="Manage and switch between multiple fitness profiles." />
                  
                  {/* Save Current Profile */}
                  <div className="mb-6 rounded-xl border border-white/[0.08] p-4" style={{ background: "rgba(9,14,22,.8)" }}>
                    <p className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">Save Current Profile</p>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Profile name (e.g., John's Plan)"
                        className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white placeholder-slate-500 focus:border-cyan-400/50 focus:outline-none"
                        id="save-profile-name"
                      />
                      <button
                        onClick={() => {
                          const input = document.getElementById("save-profile-name") as HTMLInputElement;
                          if (input.value.trim()) {
                            saveCurrentProfile(input.value.trim());
                            input.value = "";
                          }
                        }}
                        className="rounded-xl px-4 py-2 text-sm font-bold text-slate-900 transition-all hover:opacity-90 active:scale-[.98]"
                        style={{ background: "linear-gradient(135deg,#22d3ee,#a3e635)" }}
                      >
                        <Save size={14} className="inline mr-2" />
                        Save
                      </button>
                    </div>
                  </div>

                  {/* Saved Profiles List */}
                  <div className="space-y-3">
                    {savedProfiles.length === 0 ? (
                      <div className="rounded-xl border border-white/[0.08] p-8 text-center" style={{ background: "rgba(9,14,22,.8)" }}>
                        <UserPlus size={48} className="mx-auto mb-4 text-slate-600" />
                        <p className="text-slate-400">No saved profiles yet. Save your current profile to get started.</p>
                      </div>
                    ) : (
                      savedProfiles.map((savedProfile) => (
                        <motion.div
                          key={savedProfile.id}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="rounded-xl border border-white/[0.08] p-4 transition-all hover:border-cyan-400/30"
                          style={{ background: "rgba(9,14,22,.8)" }}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-black text-white">{savedProfile.name}</h3>
                                <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-cyan-300" style={{ background: "rgba(34,211,238,.12)", border: "1px solid rgba(34,211,238,.2)" }}>
                                  {savedProfile.profile.gender}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                <div>
                                  <p className="text-slate-500">Weight</p>
                                  <p className="font-bold text-white">{savedProfile.profile.currentWeight} kg → {savedProfile.profile.goalWeight} kg</p>
                                </div>
                                <div>
                                  <p className="text-slate-500">Age</p>
                                  <p className="font-bold text-white">{savedProfile.profile.age} years</p>
                                </div>
                                <div>
                                  <p className="text-slate-500">Height</p>
                                  <p className="font-bold text-white">{savedProfile.profile.height} cm</p>
                                </div>
                                <div>
                                  <p className="text-slate-500">Created</p>
                                  <p className="font-bold text-white">{new Date(savedProfile.createdAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <button
                                onClick={() => loadSavedProfile(savedProfile)}
                                className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition-all hover:border-cyan-400/40 hover:text-white"
                                title="Load this profile"
                              >
                                Load
                              </button>
                              <button
                                onClick={() => deleteSavedProfile(savedProfile.id)}
                                className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-red-400 transition-all hover:border-red-400/40 hover:text-red-300"
                                title="Delete this profile"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </GlassPanel>
              </motion.div>
            )}

            {/* ── Workouts ── */}
            {active === "workouts" && (
              <motion.div key="workouts" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <SectionHeader title="Workout Planner" subtitle="Five-day recomposition split with progressive overload, hypertrophy volume, target muscles, cues, and alternatives." />
                  <div className="space-y-3">
                    {workouts.slice(0, profile.workoutDays).map((day, idx) => {
                      const isOpen = expandedWorkout === idx;
                      return (
                        <div key={day.day} className="rounded-xl border overflow-hidden transition-all" style={{ borderColor: `${day.color}33`, background: `${day.color}08` }}>
                          <button
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-all hover:bg-white/[0.03]"
                            onClick={() => setExpandedWorkout(isOpen ? null : idx)}
                          >
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-xl grid place-items-center text-slate-900 font-black text-sm" style={{ background: day.color }}>
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-bold text-white">{day.day} · {day.split}</p>
                                <p className="text-xs text-slate-400">{day.focus}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: `${day.color}22`, color: day.color, border: `1px solid ${day.color}44` }}>
                                {day.exercises.length} exercises
                              </span>
                              {isOpen ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                            </div>
                          </button>
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                                <div className="border-t border-white/[0.06] overflow-x-auto p-3">
                                  <table className="min-w-[900px] text-left text-xs">
                                    <thead>
                                      <tr className="text-slate-500 uppercase tracking-widest">
                                        {["Exercise","Sets","Reps","Rest","Target","Secondary","Equipment","Instructions","Alternative"].map(h => (
                                          <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {day.exercises.map((ex, i) => (
                                        <tr key={i} className="border-t border-white/[0.05] hover:bg-white/[0.025] transition-colors">
                                          {ex.map((cell, j) => (
                                            <td key={j} className="px-3 py-3 align-top" style={{ color: j === 0 ? "#f1f5f9" : j === 4 ? day.color : "#94a3b8" }}>
                                              {j === 0 ? <span className="font-semibold">{cell}</span> : cell}
                                            </td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </GlassPanel>
              </motion.div>
            )}

            {/* ── Equipment ── */}
            {active === "equipment" && (
              <motion.div key="equipment" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <SectionHeader title="Equipment Library" subtitle="Detailed gym equipment cards with purpose, usage cues, and targeted muscles." />
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {equipment.map(({ name, purpose, usage, muscles, icon }, i) => (
                      <motion.article
                        key={name}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.04 }}
                        whileHover={{ y: -4, scale: 1.015 }}
                        className="rounded-2xl border border-white/[0.08] overflow-hidden cursor-default"
                        style={{ background: "linear-gradient(160deg,rgba(13,21,32,.95),rgba(9,14,22,.9))" }}
                      >
                        <div className="w-full h-36 overflow-hidden">
                          <EquipmentSVG icon={icon} />
                        </div>
                        <div className="p-4">
                          <h3 className="font-black text-white text-base">{name}</h3>
                          <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{purpose}</p>
                          <p className="mt-2 text-xs text-slate-500 leading-relaxed">{usage}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {muscles.split(", ").map(m => (
                              <span key={m} className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-cyan-300" style={{ background: "rgba(34,211,238,.12)", border: "1px solid rgba(34,211,238,.2)" }}>{m}</span>
                            ))}
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </GlassPanel>
              </motion.div>
            )}

            {/* ── Calculators ── */}
            {active === "calculators" && (
              <motion.div key="calculators" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <SectionHeader title="Fitness Calculators" subtitle="Live calculators for body composition, calories, macros, hydration, and target timeline." />
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {calculatorCards.map(({ label, value, note, color, icon: Icon }, i) => (
                      <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.035 }}
                        whileHover={{ y: -3 }}
                        className="rounded-2xl border border-white/[0.07] p-4 overflow-hidden relative"
                        style={{ background: "linear-gradient(160deg,rgba(13,21,32,.95),rgba(9,14,22,.9))" }}
                      >
                        <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full opacity-10" style={{ background: color }} />
                        <div className="flex items-center gap-2 mb-3">
                          <Icon size={14} style={{ color }} />
                          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color }}>{label}</p>
                        </div>
                        <p className="text-2xl font-black text-white">{value}</p>
                        <ProgressBar value={35 + metrics.progress * 0.6} color={color} />
                        <p className="mt-2 text-xs text-slate-500">{note}</p>
                      </motion.div>
                    ))}
                  </div>
                </GlassPanel>
              </motion.div>
            )}

            {/* ── Nutrition ── */}
            {active === "nutrition" && (
              <motion.div key="nutrition" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <SectionHeader title="Nutrition Planner" subtitle="Select foods to calculate daily calories, protein, carbohydrates, and fats." />
                  <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-6">
                      {[["Regular Home Diet", regularFoods], ["Occasional Home Diet", occasionalFoods]].map(([title, foods]) => (
                        <div key={title as string}>
                          <p className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">{title as string}</p>
                          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {(foods as Food[]).map((food) => {
                              const on = selectedFoods.includes(food.name);
                              const grams = foodGrams[food.name] || 0;
                              return (
                                <label
                                  key={food.name}
                                  className="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all hover:border-cyan-400/30"
                                  style={{ border: `1px solid ${on ? "rgba(34,211,238,.35)" : "rgba(255,255,255,.06)"}`, background: on ? "rgba(34,211,238,.08)" : "rgba(255,255,255,.025)" }}
                                >
                                  <input type="checkbox" checked={on} onChange={() => setSelectedFoods((list) => list.includes(food.name) ? list.filter((x) => x !== food.name) : [...list, food.name])} className="mt-0.5 accent-cyan-400" />
                                  <div className="flex-1">
                                    <p className="text-sm font-bold text-white">{food.name}</p>
                                    <p className="text-[11px] text-slate-500 mt-0.5">{food.calories} kcal · {food.protein}g protein (per 100g)</p>
                                  </div>
                                  {on && (
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="number"
                                        min="1"
                                        value={grams}
                                        onChange={(e) => setFoodGrams((prev) => ({ ...prev, [food.name]: Number(e.target.value) || 0 }))}
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-16 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs font-bold text-white text-center focus:border-cyan-400/50 focus:outline-none"
                                      />
                                      <span className="text-[10px] text-slate-500 font-medium">g</span>
                                    </div>
                                  )}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                    <aside className="rounded-2xl border border-white/[0.08] p-5" style={{ background: "rgba(9,14,22,.9)" }}>
                      <p className="mb-4 font-black text-white text-lg">Daily Totals</p>
                      <div className="space-y-3">
                        {[
                          { key: "Calories", val: `${round(nutrition.calories)} kcal`, color: "#f97316" },
                          { key: "Protein", val: `${round(nutrition.protein)} g`, color: "#22d3ee" },
                          { key: "Carbs", val: `${round(nutrition.carbs)} g`, color: "#a3e635" },
                          { key: "Fats", val: `${round(nutrition.fats)} g`, color: "#fb7185" },
                        ].map(({ key, val, color }) => (
                          <div key={key} className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full" style={{ background: color }} />
                              <span className="text-sm text-slate-300">{key}</span>
                            </div>
                            <span className="font-black text-white">{val}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-5 h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={[{ name: "Protein", value: nutrition.protein }, { name: "Carbs", value: nutrition.carbs }, { name: "Fats", value: nutrition.fats }]} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3}>
                              {["#22d3ee", "#a3e635", "#fb7185"].map((color) => <Cell key={color} fill={color} />)}
                            </Pie>
                            <Tooltip contentStyle={tooltipStyle} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </aside>
                  </div>
                </GlassPanel>
              </motion.div>
            )}

            {/* ── Progress ── */}
            {active === "progress" && (
              <motion.div key="progress" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <GlassPanel>
                  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <SectionHeader title="Progress Dashboard" subtitle="Weight, body fat, workout consistency, calorie tracking, and strength trends." />
                    <div className="flex flex-wrap gap-2 shrink-0">
                      {[
                        { label: "Add Week", icon: CalendarDays, fn: addProgressWeek },
                        { label: "PDF", icon: FileText, fn: exportPdf },
                        { label: "PNG", icon: Download, fn: exportChart },
                        { label: "Print", icon: Printer, fn: () => window.print() },
                      ].map(({ label, icon: Icon, fn }) => (
                        <button key={label} onClick={fn} className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-semibold text-slate-300 transition-all hover:border-cyan-400/30 hover:text-white">
                          <Icon size={14} />{label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* goal progress bar */}
                  <div className="mb-6 rounded-xl border border-white/[0.07] p-4" style={{ background: "rgba(9,14,22,.8)" }}>
                    <div className="mb-2.5 flex items-center justify-between text-sm">
                      <span className="text-slate-400 font-medium">Goal Achievement</span>
                      <strong className="text-white font-black">{metrics.progress}%</strong>
                    </div>
                    <div className="h-3 rounded-full bg-slate-800/80 overflow-hidden">
                      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${metrics.progress}%` }} transition={{ duration: 1.2, ease: "easeOut" }} style={{ background: "linear-gradient(90deg,#22d3ee,#a3e635,#f97316)" }} />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-600">
                      <span>{defaultProfile.currentWeight} kg start</span>
                      <span>{profile.goalWeight} kg goal</span>
                    </div>
                  </div>

                  <div ref={chartRef} className="grid gap-4 lg:grid-cols-2">
                    <Chart title="Weight Progress" color="#22d3ee">
                      <LineChart data={progress}><CartesianGrid strokeDasharray="3 3" stroke="#1a2940" /><XAxis dataKey="week" stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} /><Line type="monotone" dataKey="weight" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill: "#22d3ee", r: 3 }} /></LineChart>
                    </Chart>
                    <Chart title="Body Fat %" color="#f97316">
                      <LineChart data={progress}><CartesianGrid strokeDasharray="3 3" stroke="#1a2940" /><XAxis dataKey="week" stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} /><Line dataKey="bodyFat" stroke="#f97316" strokeWidth={2.5} dot={{ fill: "#f97316", r: 3 }} /></LineChart>
                    </Chart>
                    <Chart title="BMI Trend" color="#a3e635">
                      <AreaChart data={progress.map((p) => ({ ...p, bmi: round(p.weight / (profile.height / 100) ** 2) }))}><CartesianGrid strokeDasharray="3 3" stroke="#1a2940" /><XAxis dataKey="week" stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} /><Area dataKey="bmi" stroke="#a3e635" fill="#a3e63518" strokeWidth={2} /></AreaChart>
                    </Chart>
                    <Chart title="Calories Tracked" color="#fb7185">
                      <BarChart data={progress}><CartesianGrid strokeDasharray="3 3" stroke="#1a2940" /><XAxis dataKey="week" stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="calories" fill="#fb7185" radius={[6, 6, 0, 0]} opacity={0.85} /></BarChart>
                    </Chart>
                    <Chart title="Workout Consistency" color="#a3e635">
                      <BarChart data={progress}><CartesianGrid strokeDasharray="3 3" stroke="#1a2940" /><XAxis dataKey="week" stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="workouts" fill="#a3e635" radius={[6, 6, 0, 0]} opacity={0.85} /></BarChart>
                    </Chart>
                    <Chart title="Strength Progress" color="#22d3ee">
                      <LineChart data={progress}><CartesianGrid strokeDasharray="3 3" stroke="#1a2940" /><XAxis dataKey="week" stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis stroke="#374151" tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} /><Line dataKey="squat" stroke="#22d3ee" strokeWidth={2} dot={false} /><Line dataKey="bench" stroke="#a3e635" strokeWidth={2} dot={false} /><Line dataKey="deadlift" stroke="#f97316" strokeWidth={2} dot={false} /></LineChart>
                    </Chart>
                  </div>
                </GlassPanel>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        .field-group input, .field-group select, .field-group textarea {
          width: 100%;
          min-height: 2.75rem;
          border-radius: 0.75rem;
          border: 1px solid rgba(255,255,255,.08);
          background: rgba(2,6,20,.72);
          color: white;
          outline: none;
          padding: 0.65rem 0.85rem;
          font: inherit;
          transition: border-color .15s, box-shadow .15s;
        }
        .field-group textarea { resize: vertical; }
        .field-group input:focus, .field-group select:focus, .field-group textarea:focus {
          border-color: rgba(34,211,238,.55);
          box-shadow: 0 0 0 3px rgba(34,211,238,.1);
        }
        .field-group select option { background: #0d1520; }
        @media print {
          header, button, nav { display: none !important; }
          main { background: #060b14 !important; }
        }
      `}</style>
    </main>
  );
}
