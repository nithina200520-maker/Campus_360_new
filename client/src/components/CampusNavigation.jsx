import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Compass,
  Footprints,
  Layers,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  X,
  Sliders,
  Upload,
  ShieldCheck,
  Eye,
  Info,
  Maximize2,
  Minimize2,
  ArrowRight,
  Play,
  Pause,
  Repeat,
  Sparkles,
  Building2,
  DoorOpen
} from 'lucide-react';

// =========================================================================
// 1. BLUEPRINT LOCATIONS: Calibrated to 577 x 1024 Blueprint Geometry
// =========================================================================
export const BLUEPRINT_LOCATIONS = [
  // --- TOP ROW (y: 60 - 136) ---
  {
    id: 'gf-library',
    node_code: 'GF_LIBRARY',
    name: 'Library Block',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Library',
    description: 'Central Library Block, digital repository, reading halls and reference book collection',
    room_number: 'Library',
    x: 70, y: 98, width: 96, height: 76, rx: 22, ry: 60,
    door: { x: 70, y: 154 },
    photo: '/images/navigation/computer_lab_1.jpg',
    corridorNode: 'c_n_libr'
  },
  {
    id: 'gf-banana-w',
    node_code: 'GF_BANANA_W',
    name: 'Banana Ground (West)',
    building: 'Campus Grounds',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'North-West open recreational courtyard and banana plantation quadrangle',
    room_number: 'Banana Ground',
    x: 183, y: 98, width: 123, height: 76, rx: 122, ry: 60,
    door: { x: 183, y: 154 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_n_banw'
  },
  {
    id: 'gf-banana-e',
    node_code: 'GF_BANANA_E',
    name: 'Banana Ground (East)',
    building: 'Campus Grounds',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'North-East open garden courtyard and recreational green lawn',
    room_number: 'Banana Ground',
    x: 320, y: 98, width: 110, height: 76, rx: 265, ry: 60,
    door: { x: 320, y: 154 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_n_bane'
  },
  {
    id: 'gf-108',
    node_code: 'GF_ROOM_108',
    name: 'Classroom 108',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 108 with smartboard and audio-visual podium',
    room_number: '108',
    x: 420, y: 79, width: 85, height: 38, rx: 378, ry: 60,
    door: { x: 420, y: 154 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_n_106'
  },
  {
    id: 'gf-106',
    node_code: 'GF_ROOM_106',
    name: 'Classroom 106',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 106, Top Corridor East',
    room_number: '106',
    x: 420, y: 117, width: 85, height: 38, rx: 378, ry: 98,
    door: { x: 420, y: 154 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_n_106'
  },
  {
    id: 'gf-109',
    node_code: 'GF_ROOM_109',
    name: 'Classroom 109',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 109, North-East Corner Wing',
    room_number: '109',
    x: 523, y: 79, width: 86, height: 38, rx: 480, ry: 60,
    door: { x: 495, y: 154 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_n_107'
  },
  {
    id: 'gf-107',
    node_code: 'GF_ROOM_107',
    name: 'Classroom 107',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 107, North-East Wing',
    room_number: '107',
    x: 523, y: 117, width: 86, height: 38, rx: 480, ry: 98,
    door: { x: 495, y: 154 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_n_107'
  },

  // --- STAIRS ON TOP CORRIDOR ---
  {
    id: 'gf-stairs-banana',
    node_code: 'GF_STEPS_TOP_W',
    name: 'Stairs (Top Banana Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'North-West Wing Stairs connecting Ground Floor to 1st Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 180, y: 154, width: 50, height: 26, rx: 155, ry: 141,
    door: { x: 180, y: 154 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_n_banw'
  },
  {
    id: 'gf-stairs-106',
    node_code: 'GF_STEPS_TOP_E',
    name: 'Stairs (Top Corridor East Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'North-East Wing Stairs near Room 106 leading to 1st Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 395, y: 154, width: 50, height: 26, rx: 370, ry: 141,
    door: { x: 395, y: 154 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_n_106'
  },

  // --- SECOND TIER (y: 172 - 282) ---
  {
    id: 'gf-caed',
    node_code: 'GF_CAED_LAB',
    name: 'CAED Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computer Aided Engineering Drawing (CAED) & Design Studio',
    room_number: 'CAED Lab',
    x: 45, y: 230, width: 46, height: 110, rx: 22, ry: 172,
    door: { x: 105, y: 230 },
    photo: '/images/navigation/computer_lab_1.jpg',
    corridorNode: 'c_w_caed'
  },
  {
    id: 'gf-103',
    node_code: 'GF_ROOM_103',
    name: 'Classroom 103',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Classroom 103, West Wing Academic Hall',
    room_number: '103',
    x: 120, y: 227, width: 68, height: 110, rx: 86, ry: 172,
    door: { x: 105, y: 250 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_w_103'
  },
  {
    id: 'gf-ground-nw',
    node_code: 'GF_GROUND_NW',
    name: 'Ground (North-West Courtyard)',
    building: 'Campus Grounds',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'Upper West Open Courtyard and assembly area',
    room_number: 'Ground',
    x: 216, y: 227, width: 124, height: 110, rx: 154, ry: 172,
    door: { x: 278, y: 227 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_c_up'
  },
  {
    id: 'gf-ground-ne',
    node_code: 'GF_GROUND_NE',
    name: 'Ground (North-East Courtyard)',
    building: 'Campus Grounds',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'Upper East Open Courtyard and garden area',
    room_number: 'Ground',
    x: 351, y: 227, width: 94, height: 110, rx: 304, ry: 172,
    door: { x: 304, y: 227 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_c_up'
  },
  {
    id: 'gf-110',
    node_code: 'GF_ROOM_110',
    name: 'Classroom 110',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 110, East Corridor Wing',
    room_number: '110',
    x: 432, y: 200, width: 64, height: 55, rx: 400, ry: 172,
    door: { x: 472, y: 200 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_e_110'
  },
  {
    id: 'gf-104',
    node_code: 'GF_ROOM_104',
    name: 'Classroom 104',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 104, East Academic Corridor',
    room_number: '104',
    x: 432, y: 255, width: 64, height: 55, rx: 400, ry: 227,
    door: { x: 472, y: 255 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_e_104'
  },
  {
    id: 'gf-staff-room',
    node_code: 'GF_STAFF_ROOM',
    name: 'Staff Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Office',
    description: 'Faculty Staff Room, North-East Wing',
    room_number: 'Staff Room',
    x: 523, y: 200, width: 86, height: 55, rx: 480, ry: 172,
    door: { x: 472, y: 200 },
    photo: '/images/navigation/chemistry_staff.jpg',
    corridorNode: 'c_e_110'
  },
  {
    id: 'gf-105',
    node_code: 'GF_ROOM_105',
    name: 'Classroom 105',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 105, East Wing',
    room_number: '105',
    x: 523, y: 255, width: 86, height: 55, rx: 480, ry: 227,
    door: { x: 472, y: 255 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_e_104'
  },

  // --- CENTRAL STAIRCASE & WASHROOMS TIER (y: 284 - 408) ---
  {
    id: 'gf-girls-washroom',
    node_code: 'GF_GIRLS_WASH',
    name: 'Girls Washroom',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Restroom',
    description: 'Ladies Restroom & Sanitary Amenities',
    room_number: 'Girls Washroom',
    x: 153, y: 349, width: 70, height: 102, rx: 118, ry: 298,
    door: { x: 105, y: 320 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_w_wash'
  },
  {
    id: 'gf-central-stairs',
    node_code: 'GF_STEPS_CENTRAL',
    name: 'Central Grand Staircase',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Main 4-flight Central Grand Staircase connecting Ground Floor to First Floor & Higher Levels',
    room_number: 'Stairs',
    isStaircase: true,
    x: 290, y: 345, width: 170, height: 95, rx: 200, ry: 298,
    door: { x: 290, y: 345 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_c_stair'
  },
  {
    id: 'gf-boys-washroom',
    node_code: 'GF_BOYS_WASH',
    name: 'Boys Washroom',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Restroom',
    description: 'Gentlemen Restroom & Amenities',
    room_number: 'Boys Washroom',
    x: 430, y: 362, width: 64, height: 75, rx: 398, ry: 325,
    door: { x: 472, y: 362 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_e_plce'
  },
  {
    id: 'gf-placement-office',
    node_code: 'GF_PLACEMENT',
    name: 'Placement Office',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Office',
    description: 'Training and Placement Cell, Corporate Relations & Student Career Services',
    room_number: 'Placement Office',
    x: 523, y: 362, width: 86, height: 75, rx: 480, ry: 325,
    door: { x: 472, y: 362 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_plce'
  },

  // --- FAR-LEFT UPPER WING ---
  {
    id: 'gf-chem-lab',
    node_code: 'GF_CHEM_LAB',
    name: 'Chemistry Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Engineering Chemistry Laboratory with safety stations & reagents',
    room_number: 'Chemistry Lab',
    x: 58, y: 370, width: 72, height: 90, rx: 22, ry: 325,
    door: { x: 105, y: 370 },
    photo: '/images/navigation/chemistry_lab.jpg',
    corridorNode: 'c_w_chlb'
  },
  {
    id: 'gf-101',
    node_code: 'GF_ROOM_101',
    name: 'Classroom 101',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 101, Ground Floor West Wing',
    room_number: '101',
    x: 58, y: 480, width: 72, height: 133, rx: 22, ry: 415,
    door: { x: 105, y: 480 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_w_102'
  },

  // --- THIRD TIER (y: 408 - 548) ---
  {
    id: 'gf-chem-staff',
    node_code: 'GF_CHEM_STAFF',
    name: 'Chemistry Staff',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: 'Department of Chemistry Faculty and Research Staff Room',
    room_number: 'Chemistry Staff',
    x: 154, y: 438, width: 72, height: 60, rx: 118, ry: 408,
    door: { x: 105, y: 438 },
    photo: '/images/navigation/chemistry_staff.jpg',
    corridorNode: 'c_w_chem'
  },
  {
    id: 'gf-102',
    node_code: 'GF_ROOM_102',
    name: 'Classroom 102',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 102, Corridor 2 West',
    room_number: '102',
    x: 154, y: 505, width: 72, height: 74, rx: 118, ry: 468,
    door: { x: 105, y: 505 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_w_102'
  },
  {
    id: 'gf-ground-mid',
    node_code: 'GF_GROUND_MID',
    name: 'Ground (Middle Courtyard)',
    building: 'Campus Grounds',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'Central Open Courtyard and Quadrangle between Labs and Classrooms',
    room_number: 'Ground',
    x: 294, y: 475, width: 208, height: 134, rx: 190, ry: 408,
    door: { x: 290, y: 550 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_c_mid'
  },
  {
    id: 'gf-lab-3',
    node_code: 'GF_LAB_3',
    name: 'LAB 3',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Advanced Systems, Simulation and Networking Laboratory 3',
    room_number: 'LAB 3',
    x: 432, y: 475, width: 64, height: 134, rx: 400, ry: 408,
    door: { x: 472, y: 475 },
    photo: '/images/navigation/computer_lab_2.jpg',
    corridorNode: 'c_e_lab3'
  },
  {
    id: 'gf-seminar-hall',
    node_code: 'GF_SEMINAR',
    name: 'Seminar Hall',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Auditorium',
    description: 'Air-Conditioned College Seminar & Conference Hall with AV Equipment',
    room_number: 'Seminar Hall',
    x: 523, y: 492, width: 86, height: 168, rx: 480, ry: 408,
    door: { x: 472, y: 492 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_lab3'
  },

  // --- CORRIDOR 2 STAIRS ---
  {
    id: 'gf-stairs-corridor2-w',
    node_code: 'GF_STEPS_MID_W',
    name: 'Stairs (Corridor 2 West Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Corridor 2 West Staircase to Upper Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 205, y: 550, width: 70, height: 26, rx: 170, ry: 537,
    door: { x: 205, y: 550 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_m_stpw'
  },
  {
    id: 'gf-stairs-corridor2-e',
    node_code: 'GF_STEPS_MID_E',
    name: 'Stairs (Corridor 2 East Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Corridor 2 East Staircase to Upper Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 315, y: 568, width: 70, height: 26, rx: 280, ry: 555,
    door: { x: 315, y: 568 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_m_stpe'
  },

  // --- FOURTH TIER (y: 594 - 778) ---
  {
    id: 'gf-lab-2',
    node_code: 'GF_LAB_2',
    name: 'LAB 2',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computer Programming, Data Structures & Object Oriented Programming Lab 2',
    room_number: 'LAB 2',
    x: 59, y: 632, width: 74, height: 115, rx: 22, ry: 575,
    door: { x: 105, y: 632 },
    photo: '/images/navigation/computer_lab_2.jpg',
    corridorNode: 'c_w_lab2'
  },
  {
    id: 'gf-lab-1',
    node_code: 'GF_LAB_1',
    name: 'LAB 1',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computer Science Fundamental Computing & Hardware Laboratory 1',
    room_number: 'LAB 1',
    x: 59, y: 767, width: 74, height: 155, rx: 22, ry: 690,
    door: { x: 105, y: 767 },
    photo: '/images/navigation/computer_lab_1.jpg',
    corridorNode: 'c_w_lab1'
  },
  {
    id: 'gf-cse-staff',
    node_code: 'GF_CSE_STAFF',
    name: 'CSE Staff Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: 'Computer Science and Engineering Faculty Chamber',
    room_number: 'CSE Staff Room',
    x: 157, y: 632, width: 65, height: 105, rx: 125, ry: 580,
    door: { x: 105, y: 632 },
    photo: '/images/navigation/cse_staff_room.jpg',
    corridorNode: 'c_w_lab2'
  },
  {
    id: 'gf-store-room',
    node_code: 'GF_STORE_ROOM',
    name: 'Store Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Utility',
    description: 'Departmental Hardware, Server Accessories & Supplies Storage',
    room_number: 'Store Room',
    x: 157, y: 725, width: 65, height: 80, rx: 125, ry: 685,
    door: { x: 105, y: 725 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_w_lab1'
  },
  {
    id: 'gf-kabaddi-ground',
    node_code: 'GF_KABADDI_GROUND',
    name: 'Kabaddi Ground',
    building: 'Campus Grounds',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'Main Outdoor Kabaddi Ground & Sports Courtyard in Center Campus',
    room_number: 'Kabaddi Ground',
    x: 294, y: 672, width: 208, height: 185, rx: 190, ry: 580,
    door: { x: 290, y: 775 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_s_entr'
  },
  {
    id: 'gf-ec-hod',
    node_code: 'GF_EC_HOD',
    name: 'E&C HOD Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: 'Electronics & Communication Engineering Department HOD Chamber',
    room_number: 'E&C HOD Room',
    x: 432, y: 610, width: 64, height: 60, rx: 400, ry: 580,
    door: { x: 472, y: 610 },
    photo: '/images/chamber.jpg',
    corridorNode: 'c_e_ech'
  },
  {
    id: 'gf-cse-hod',
    node_code: 'GF_CSE_HOD',
    name: 'CSE HOD Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: 'Computer Science and Engineering Department HOD Chamber',
    room_number: 'CSE HOD Room',
    x: 432, y: 670, width: 64, height: 60, rx: 400, ry: 640,
    door: { x: 472, y: 670 },
    photo: '/images/chamber.jpg',
    corridorNode: 'c_e_cseh'
  },
  {
    id: 'gf-student-welfare',
    node_code: 'GF_STUDENT_WELFARE',
    name: 'Student Welfare Office',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Office',
    description: 'Student Welfare, Scholarship & Grievance Cell Office',
    room_number: 'Student Welfare Office',
    x: 432, y: 732, width: 64, height: 65, rx: 400, ry: 700,
    door: { x: 472, y: 732 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_welf'
  },
  {
    id: 'gf-office',
    node_code: 'GF_OFFICE',
    name: 'Office',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Administrative Office',
    description: 'Main Administrative, Admissions, Accounts and Student Services Office',
    room_number: 'Office',
    x: 523, y: 680, width: 86, height: 200, rx: 480, ry: 580,
    door: { x: 472, y: 680 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_cseh'
  },

  // --- BOTTOM TIER (y: 778 - 875) & MAIN ENTRANCE ---
  {
    id: 'gf-aids-hod',
    node_code: 'GF_AIDS_HOD',
    name: 'AIDS HOD Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: 'Artificial Intelligence & Data Science Department HOD Executive Chamber',
    room_number: 'AIDS HOD Room',
    x: 128, y: 820, width: 64, height: 70, rx: 96, ry: 785,
    door: { x: 128, y: 775 },
    photo: '/images/navigation/aids_room.jpg',
    corridorNode: 'c_s_aids'
  },
  {
    id: 'gf-current-room',
    node_code: 'GF_CURRENT_ROOM',
    name: 'Current Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Utility',
    description: 'Electrical Current Distribution, Main Substation and Power Control Room',
    room_number: 'Current Room',
    x: 190, y: 820, width: 60, height: 70, rx: 160, ry: 785,
    door: { x: 190, y: 775 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_s_curr'
  },
  {
    id: 'gf-entrance-stairs',
    node_code: 'GF_STEPS_ENTRANCE',
    name: 'Stairs (Entrance Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Main Entrance Staircase leading to 1st Floor and Upper Academic Wings',
    room_number: 'Stairs',
    isStaircase: true,
    x: 376, y: 820, width: 42, height: 70, rx: 355, ry: 785,
    door: { x: 376, y: 775 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_s_step'
  },
  {
    id: 'gf-principal',
    node_code: 'GF_PRINCIPAL',
    name: 'Principal Chamber',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Executive Office',
    description: 'Office of the Principal, Government Engineering College, Hassan',
    room_number: 'Principal Chamber',
    x: 450, y: 820, width: 100, height: 70, rx: 400, ry: 785,
    door: { x: 450, y: 775 },
    photo: '/images/chamber.jpg',
    corridorNode: 'c_s_prin'
  },
  {
    id: 'gf-entrance',
    node_code: 'GF_ENTRANCE',
    name: 'Entrance',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Campus Gate',
    description: 'Main Campus Portal & Entrance Porch with College Signboard',
    room_number: 'Entrance',
    x: 290, y: 870, width: 70, height: 40, rx: 255, ry: 855,
    door: { x: 290, y: 775 },
    photo: '/images/navigation/entrance_ce.jpg',
    corridorNode: 'd_entrance'
  }
];

// =========================================================================
// 2. CORRIDOR NAVIGATION GRAPH (WALKABLE INTERIOR NETWORK)
// =========================================================================
export const CORRIDOR_GRAPH_NODES = {
  // South Corridor (y = 775)
  'c_s_west': { x: 105, y: 775, name: 'South-West Corridor Junction' },
  'c_s_aids': { x: 128, y: 775, name: 'South Corridor (AIDS HOD)' },
  'c_s_curr': { x: 190, y: 775, name: 'South Corridor (Current Room)' },
  'c_s_entr': { x: 290, y: 775, name: 'Main Entrance Foyer & Corridor Junction' },
  'c_s_step': { x: 376, y: 775, name: 'South Corridor (Entrance Stairs)' },
  'c_s_prin': { x: 450, y: 775, name: 'South Corridor (Principal Chamber)' },
  'c_s_east': { x: 472, y: 775, name: 'South-East Corridor Junction' },

  // Entrance door
  'd_entrance': { x: 290, y: 870, name: 'Main Entrance Gate' },

  // West Corridor (x = 105)
  'c_w_lab1': { x: 105, y: 767, name: 'West Corridor (LAB 1 & Store Room)' },
  'c_w_lab2': { x: 105, y: 632, name: 'West Corridor (LAB 2 & CSE Staff)' },
  'c_w_mid':  { x: 105, y: 550, name: 'West Corridor / Corridor 2 Junction' },
  'c_w_102':  { x: 105, y: 505, name: 'West Corridor (Classroom 101 & 102)' },
  'c_w_chem': { x: 105, y: 438, name: 'West Corridor (Chemistry Staff)' },
  'c_w_chlb': { x: 105, y: 370, name: 'West Corridor (Chemistry Lab)' },
  'c_w_wash': { x: 105, y: 320, name: 'West Corridor (Girls Washroom)' },
  'c_w_103':  { x: 105, y: 250, name: 'West Corridor (CAED Lab & 103)' },
  'c_w_caed': { x: 105, y: 230, name: 'West Corridor (CAED Lab)' },
  'c_w_north':{ x: 105, y: 154, name: 'North-West Corridor Junction' },

  // East Corridor (x = 472)
  'c_e_welf': { x: 472, y: 732, name: 'East Corridor (Student Welfare & Office)' },
  'c_e_cseh': { x: 472, y: 670, name: 'East Corridor (CSE HOD & Office)' },
  'c_e_ech':  { x: 472, y: 610, name: 'East Corridor (E&C HOD & Office)' },
  'c_e_mid':  { x: 472, y: 550, name: 'East Corridor / Corridor 2 Junction' },
  'c_e_lab3': { x: 472, y: 475, name: 'East Corridor (LAB 3 & Seminar Hall)' },
  'c_e_plce': { x: 472, y: 362, name: 'East Corridor (Placement Office & Boys Washroom)' },
  'c_e_104':  { x: 472, y: 255, name: 'East Corridor (Classroom 104 & 105)' },
  'c_e_110':  { x: 472, y: 200, name: 'East Corridor (Classroom 110 & Staff Room)' },
  'c_e_north':{ x: 472, y: 154, name: 'North-East Corridor Junction' },

  // North Corridor (y = 154)
  'c_n_libr': { x: 70,  y: 154, name: 'North Corridor (Library Block)' },
  'c_n_banw': { x: 183, y: 154, name: 'North Corridor (Banana Ground West & Stairs)' },
  'c_n_cent': { x: 290, y: 154, name: 'North-Central Corridor Junction' },
  'c_n_bane': { x: 320, y: 154, name: 'North Corridor (Banana Ground East)' },
  'c_n_106':  { x: 420, y: 154, name: 'North Corridor (Classrooms 106, 108 & Stairs)' },
  'c_n_107':  { x: 523, y: 154, name: 'North Corridor (Classrooms 107 & 109)' },

  // Corridor 2 (y = 550)
  'c_m_stpw': { x: 205, y: 550, name: 'Corridor 2 (West Stairs)' },
  'c_m_cent': { x: 290, y: 550, name: 'Corridor 2 Central Junction (Ground Access)' },
  'c_m_stpe': { x: 315, y: 568, name: 'Corridor 2 (East Stairs)' },

  // Central Vertical Corridor & Central Grand Staircase
  'c_c_up':   { x: 290, y: 227, name: 'Upper Central Corridor (Courtyard Access)' },
  'c_c_stair':{ x: 290, y: 345, name: 'Central Grand Staircase (Ground & 1st Floor Transition)' },
  'c_c_mid':  { x: 290, y: 475, name: 'Middle Ground Courtyard Center' }
};

export const CORRIDOR_EDGES = [
  // South Corridor
  ['c_s_west', 'c_s_aids'],
  ['c_s_aids', 'c_s_curr'],
  ['c_s_curr', 'c_s_entr'],
  ['c_s_entr', 'c_s_step'],
  ['c_s_step', 'c_s_prin'],
  ['c_s_prin', 'c_s_east'],
  ['c_s_entr', 'd_entrance'],

  // West Corridor
  ['c_s_west', 'c_w_lab1'],
  ['c_w_lab1', 'c_w_lab2'],
  ['c_w_lab2', 'c_w_mid'],
  ['c_w_mid', 'c_w_102'],
  ['c_w_102', 'c_w_chem'],
  ['c_w_chem', 'c_w_chlb'],
  ['c_w_chlb', 'c_w_wash'],
  ['c_w_wash', 'c_w_103'],
  ['c_w_103', 'c_w_caed'],
  ['c_w_caed', 'c_w_north'],

  // East Corridor
  ['c_s_east', 'c_e_welf'],
  ['c_e_welf', 'c_e_cseh'],
  ['c_e_cseh', 'c_e_ech'],
  ['c_e_ech', 'c_e_mid'],
  ['c_e_mid', 'c_e_lab3'],
  ['c_e_lab3', 'c_e_plce'],
  ['c_e_plce', 'c_e_104'],
  ['c_e_104', 'c_e_110'],
  ['c_e_110', 'c_e_north'],

  // North Corridor
  ['c_n_libr', 'c_w_north'],
  ['c_w_north', 'c_n_banw'],
  ['c_n_banw', 'c_n_cent'],
  ['c_n_cent', 'c_n_bane'],
  ['c_n_bane', 'c_n_106'],
  ['c_n_106', 'c_e_north'],
  ['c_e_north', 'c_n_107'],

  // Corridor 2
  ['c_w_mid', 'c_m_stpw'],
  ['c_m_stpw', 'c_m_cent'],
  ['c_m_cent', 'c_m_stpe'],
  ['c_m_stpe', 'c_e_mid'],

  // Central Vertical Corridor & Grand Staircase
  ['c_n_cent', 'c_c_up'],
  ['c_c_up', 'c_c_stair'],
  ['c_c_stair', 'c_c_mid'],
  ['c_c_mid', 'c_m_cent']
];

// =========================================================================
// 3. DIJKSTRA INDOOR PATHFINDING (STRICT CORRIDOR-BASED)
// =========================================================================
export function findShortestCorridorRoute(startNodeKey, endNodeKey) {
  if (!startNodeKey || !endNodeKey) return null;
  if (startNodeKey === endNodeKey) {
    const pt = CORRIDOR_GRAPH_NODES[startNodeKey] || { x: 290, y: 775 };
    return { pathKeys: [startNodeKey], points: [pt], distanceMeters: 0, stepsCount: 0, etaMinutes: 0 };
  }

  const adj = {};
  for (const [u, v] of CORRIDOR_EDGES) {
    if (!CORRIDOR_GRAPH_NODES[u] || !CORRIDOR_GRAPH_NODES[v]) continue;
    if (!adj[u]) adj[u] = [];
    if (!adj[v]) adj[v] = [];
    const d = Math.hypot(
      CORRIDOR_GRAPH_NODES[u].x - CORRIDOR_GRAPH_NODES[v].x,
      CORRIDOR_GRAPH_NODES[u].y - CORRIDOR_GRAPH_NODES[v].y
    );
    adj[u].push({ node: v, dist: d });
    adj[v].push({ node: u, dist: d });
  }

  const dist = {};
  const prev = {};
  const unvisited = new Set(Object.keys(CORRIDOR_GRAPH_NODES));

  for (const k of Object.keys(CORRIDOR_GRAPH_NODES)) {
    dist[k] = Infinity;
  }
  dist[startNodeKey] = 0;

  while (unvisited.size > 0) {
    let curr = null;
    let bestD = Infinity;
    for (const u of unvisited) {
      if (dist[u] < bestD) {
        bestD = dist[u];
        curr = u;
      }
    }

    if (!curr || bestD === Infinity) break;
    if (curr === endNodeKey) break;

    unvisited.delete(curr);

    for (const edge of (adj[curr] || [])) {
      if (!unvisited.has(edge.node)) continue;
      const alt = dist[curr] + edge.dist;
      if (alt < dist[edge.node]) {
        dist[edge.node] = alt;
        prev[edge.node] = curr;
      }
    }
  }

  if (dist[endNodeKey] === Infinity) return null;

  const pathKeys = [];
  let u = endNodeKey;
  while (u) {
    pathKeys.unshift(u);
    u = prev[u];
  }

  const points = pathKeys.map(k => CORRIDOR_GRAPH_NODES[k]);
  
  // 1 canvas unit = 0.25 meters; walking speed = 1.2 m/s
  const distanceMeters = Math.max(10, Math.round(dist[endNodeKey] * 0.25));
  const stepsCount = Math.round(distanceMeters / 0.75);
  const etaMinutes = (distanceMeters / (1.2 * 60)).toFixed(1);

  return { pathKeys, points, distanceMeters, stepsCount, etaMinutes };
}

// Generate human-friendly turn-by-turn guidance
export function generateTurnDirections(pathKeys, sourceLoc, destLoc) {
  if (!pathKeys || pathKeys.length === 0) return [];
  const directions = [];

  directions.push({
    icon: 'start',
    text: `Start from ${sourceLoc ? sourceLoc.name : 'Starting Location'}. Step into the connecting corridor.`,
    color: 'emerald'
  });

  for (let i = 0; i < pathKeys.length - 1; i++) {
    const curKey = pathKeys[i];
    const nxtKey = pathKeys[i + 1];
    const curNode = CORRIDOR_GRAPH_NODES[curKey];
    const nxtNode = CORRIDOR_GRAPH_NODES[nxtKey];

    const dx = nxtNode.x - curNode.x;
    const dy = nxtNode.y - curNode.y;
    const legMeters = Math.max(5, Math.round(Math.hypot(dx, dy) * 0.25));

    if (curKey.includes('stair') || nxtKey.includes('stair') || curKey.includes('step') || nxtKey.includes('step')) {
      directions.push({
        icon: 'stairs',
        text: `Proceed past staircase junction (${nxtNode.name}). Take stairs if navigating between floors.`,
        color: 'rose'
      });
    } else if (Math.abs(dx) > Math.abs(dy)) {
      const dir = dx > 0 ? 'East (Right)' : 'West (Left)';
      directions.push({
        icon: 'walk',
        text: `Walk straight along the corridor heading ${dir} for ${legMeters}m towards ${nxtNode.name}.`,
        color: 'amber'
      });
    } else {
      const dir = dy > 0 ? 'South (towards Entrance)' : 'North (towards Library / Labs)';
      directions.push({
        icon: 'walk',
        text: `Walk along the hallway heading ${dir} for ${legMeters}m passing ${nxtNode.name}.`,
        color: 'amber'
      });
    }
  }

  directions.push({
    icon: 'destination',
    text: `Arrive at your destination: ${destLoc ? destLoc.name : 'Destination'}.`,
    color: 'blue'
  });

  return directions;
}

// =========================================================================
// 4. MAIN COMPONENT: CAMPUS INDOOR NAVIGATION
// =========================================================================
export default function CampusNavigation({ onBack }) {
  // Navigation State
  const [sourceCode, setSourceCode] = useState('GF_ENTRANCE');
  const [destinationCode, setDestinationCode] = useState('GF_LIBRARY');
  const [activeRoute, setActiveRoute] = useState(null);
  const [routeError, setRouteError] = useState('');
  
  // Search & Filter State
  const [sourceSearch, setSourceSearch] = useState('Entrance');
  const [destSearch, setDestSearch] = useState('Library Block');
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Interactive Viewport State (Zoom & Pan)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showBlueprintScan, setShowBlueprintScan] = useState(false);

  // Photo Modal & Location Detail
  const [activePhotoLocation, setActivePhotoLocation] = useState(null);

  // Walk Simulation State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStepIndex, setSimStepIndex] = useState(0);

  // Admin Role Check
  const [userRole, setUserRole] = useState('student');
  const [isMainAdmin, setIsMainAdmin] = useState(false);
  const [adminLocations, setAdminLocations] = useState(BLUEPRINT_LOCATIONS);
  const [showAdminEditModal, setShowAdminEditModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);

  const containerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const u = JSON.parse(storedUser);
        setUserRole(u.role || 'student');
        if (u.role === 'campus_admin' || u.role === 'main_admin' || u.is_admin || u.email?.includes('admin')) {
          setIsMainAdmin(true);
        }
      }
    } catch (_) {}

    // Calculate initial default route: Entrance to Library Block
    handleCalculateRoute('GF_ENTRANCE', 'GF_LIBRARY');
  }, []);

  // Quick lookup maps
  const locationMap = useMemo(() => {
    const map = {};
    for (const loc of adminLocations) {
      map[loc.node_code] = loc;
    }
    return map;
  }, [adminLocations]);

  const sourceLoc = locationMap[sourceCode] || null;
  const destLoc = locationMap[destinationCode] || null;

  // Filtered locations for search
  const filterList = (query) => {
    if (!query) return adminLocations;
    const q = query.toLowerCase().trim();
    return adminLocations.filter(loc =>
      loc.name.toLowerCase().includes(q) ||
      loc.room_number?.toLowerCase().includes(q) ||
      loc.category.toLowerCase().includes(q) ||
      loc.description.toLowerCase().includes(q)
    );
  };

  const filteredSourceResults = useMemo(() => filterList(sourceSearch), [sourceSearch, adminLocations]);
  const filteredDestResults = useMemo(() => filterList(destSearch), [destSearch, adminLocations]);

  // Route Calculation Function
  function handleCalculateRoute(sCode, dCode) {
    const s = locationMap[sCode || sourceCode];
    const d = locationMap[dCode || destinationCode];

    if (!s || !d) {
      setRouteError('Please select both a valid Source and Destination.');
      setActiveRoute(null);
      return;
    }

    if (s.node_code === d.node_code) {
      setRouteError('Source and Destination are the same location.');
      setActiveRoute({
        pathKeys: [s.corridorNode],
        points: [s.door, s],
        distanceMeters: 0,
        stepsCount: 0,
        etaMinutes: 0
      });
      return;
    }

    setRouteError('');
    const route = findShortestCorridorRoute(s.corridorNode, d.corridorNode);

    if (!route || route.points.length === 0) {
      setRouteError('No accessible corridor route found between these locations.');
      setActiveRoute(null);
      return;
    }

    // Connect exact room doors to corridor path for seamless navigation
    const fullPoints = [
      { x: s.x, y: s.y, name: s.name },
      { x: s.door.x, y: s.door.y, name: `${s.name} Door` },
      ...route.points,
      { x: d.door.x, y: d.door.y, name: `${d.name} Door` },
      { x: d.x, y: d.y, name: d.name }
    ];

    setActiveRoute({
      ...route,
      points: fullPoints
    });

    setIsSimulating(false);
    setSimStepIndex(0);
  }

  // Clear Route
  function handleClearRoute() {
    setActiveRoute(null);
    setRouteError('');
    setIsSimulating(false);
  }

  // Reset Map Viewport
  function handleResetMap() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsSimulating(false);
  }

  // Swap Source and Destination
  function handleSwapLocations() {
    const tempCode = sourceCode;
    const tempSearch = sourceSearch;
    setSourceCode(destinationCode);
    setSourceSearch(destSearch);
    setDestinationCode(tempCode);
    setDestSearch(tempSearch);
    handleCalculateRoute(destinationCode, tempCode);
  }

  // Quick preset test buttons as required by user prompt
  function handlePresetTest(s, d) {
    const sLoc = locationMap[s];
    const dLoc = locationMap[d];
    if (sLoc && dLoc) {
      setSourceCode(s);
      setSourceSearch(sLoc.name);
      setDestinationCode(d);
      setDestSearch(dLoc.name);
      handleCalculateRoute(s, d);
    }
  }

  // Mouse pan handlers
  const handleMouseDown = (e) => {
    if (e.target.closest('button') || e.target.closest('.interactive-control')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Turn directions
  const directions = useMemo(() => {
    if (!activeRoute) return [];
    return generateTurnDirections(activeRoute.pathKeys, sourceLoc, destLoc);
  }, [activeRoute, sourceLoc, destLoc]);

  // Simulation timer
  useEffect(() => {
    let timer = null;
    if (isSimulating && activeRoute && activeRoute.points.length > 0) {
      timer = setInterval(() => {
        setSimStepIndex(prev => {
          if (prev >= activeRoute.points.length - 1) {
            setIsSimulating(false);
            return prev;
          }
          return prev + 1;
        });
      }, 700);
    }
    return () => clearInterval(timer);
  }, [isSimulating, activeRoute]);

  // SVG route polyline string
  const routePointsString = useMemo(() => {
    if (!activeRoute || !activeRoute.points || activeRoute.points.length === 0) return '';
    return activeRoute.points.map(p => `${p.x},${p.y}`).join(' ');
  }, [activeRoute]);

  // Handle Admin Save Location
  const handleAdminSave = (e) => {
    e.preventDefault();
    if (!editingLocation) return;
    setAdminLocations(prev =>
      prev.map(item => item.id === editingLocation.id ? editingLocation : item)
    );
    setShowAdminEditModal(false);
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-indigo-950/80 bg-[#0d132a]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-800/60 bg-[#16204c] px-3 py-1.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-700 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md">
                <Navigation className="h-4 w-4 text-white" />
              </span>
              <div>
                <h1 className="text-sm font-black tracking-wide text-white sm:text-base">
                  College Indoor Navigation
                </h1>
                <p className="text-[10px] text-indigo-300/70">
                  Government Engineering College, Mosalehosahalli • Blueprint-Based Corridor Routing
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isMainAdmin && (
              <span className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Main Admin Edit Access
              </span>
            )}
            <button
              onClick={() => setShowBlueprintScan(prev => !prev)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                showBlueprintScan
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-indigo-800/60 bg-[#16204c] text-indigo-200 hover:bg-indigo-700/60'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {showBlueprintScan ? 'Hide Blueprint Scan' : 'Overlay Blueprint Scan'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-3 sm:p-5">
        {/* ================================================================= */}
        {/* SECTION 4: SOURCE AND DESTINATION SEARCH PANEL                    */}
        {/* ================================================================= */}
        <section className="mb-4 rounded-2xl border border-indigo-900/80 bg-[#0e1633] p-4 shadow-xl">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            {/* SOURCE INPUT */}
            <div className="relative md:col-span-4">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Source Location (Where are you standing?)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={sourceSearch}
                  onChange={(e) => {
                    setSourceSearch(e.target.value);
                    setShowSourceDropdown(true);
                  }}
                  onFocus={() => setShowSourceDropdown(true)}
                  placeholder="Search room no, name (e.g. Entrance, 101, Lab 1)..."
                  className="w-full rounded-xl border border-emerald-500/40 bg-[#162248] px-3.5 py-2.5 text-xs font-semibold text-white placeholder-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                />
                <Search className="absolute right-3 top-3 h-4 w-4 text-emerald-400/70" />
              </div>

              {/* Source Autocomplete Dropdown */}
              {showSourceDropdown && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-indigo-800 bg-[#121c3d] p-1 shadow-2xl">
                  {filteredSourceResults.map(loc => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setSourceCode(loc.node_code);
                        setSourceSearch(loc.name);
                        setShowSourceDropdown(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-emerald-500/20 transition"
                    >
                      <div>
                        <span className="font-bold text-white">{loc.name}</span>
                        <span className="ml-2 text-[10px] text-emerald-300">({loc.category})</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{loc.room_number}</span>
                    </button>
                  ))}
                  {filteredSourceResults.length === 0 && (
                    <div className="p-3 text-center text-xs text-slate-400">No matching locations found</div>
                  )}
                </div>
              )}
            </div>

            {/* SWAP BUTTON */}
            <div className="flex justify-center md:col-span-1">
              <button
                type="button"
                onClick={handleSwapLocations}
                title="Swap Source and Destination"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-700/60 bg-[#1b2654] text-indigo-200 transition hover:border-amber-400 hover:bg-amber-400 hover:text-slate-950"
              >
                <Repeat className="h-4 w-4 rotate-90 md:rotate-0" />
              </button>
            </div>

            {/* DESTINATION INPUT */}
            <div className="relative md:col-span-4">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-blue-400">
                <MapPin className="h-3 w-3 text-blue-400" />
                Destination Location (Where do you want to go?)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={destSearch}
                  onChange={(e) => {
                    setDestSearch(e.target.value);
                    setShowDestDropdown(true);
                  }}
                  onFocus={() => setShowDestDropdown(true)}
                  placeholder="Search destination (e.g. Library, Placement, 106)..."
                  className="w-full rounded-xl border border-blue-500/40 bg-[#162248] px-3.5 py-2.5 text-xs font-semibold text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                />
                <Search className="absolute right-3 top-3 h-4 w-4 text-blue-400/70" />
              </div>

              {/* Destination Autocomplete Dropdown */}
              {showDestDropdown && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-indigo-800 bg-[#121c3d] p-1 shadow-2xl">
                  {filteredDestResults.map(loc => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setDestinationCode(loc.node_code);
                        setDestSearch(loc.name);
                        setShowDestDropdown(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-500/20 transition"
                    >
                      <div>
                        <span className="font-bold text-white">{loc.name}</span>
                        <span className="ml-2 text-[10px] text-blue-300">({loc.category})</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{loc.room_number}</span>
                    </button>
                  ))}
                  {filteredDestResults.length === 0 && (
                    <div className="p-3 text-center text-xs text-slate-400">No matching locations found</div>
                  )}
                </div>
              )}
            </div>

            {/* ACTION BUTTONS: FIND ROUTE & CLEAR */}
            <div className="flex items-center gap-2 md:col-span-3">
              <button
                type="button"
                onClick={() => handleCalculateRoute(sourceCode, destinationCode)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 active:scale-95 transition"
              >
                <Sparkles className="h-4 w-4" />
                FIND ROUTE
              </button>
              <button
                type="button"
                onClick={handleClearRoute}
                title="Clear Current Route"
                className="rounded-xl border border-indigo-700/60 bg-[#162248] px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 transition"
              >
                CLEAR
              </button>
              <button
                type="button"
                onClick={handleResetMap}
                title="Reset Map View"
                className="rounded-xl border border-indigo-700/60 bg-[#162248] px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-indigo-600 hover:text-white transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Preset Buttons for 6 Required Test Situations */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-indigo-900/60 pt-3">
            <span className="text-[11px] font-bold text-indigo-300/80">Test Presets:</span>
            <button
              onClick={() => handlePresetTest('GF_ENTRANCE', 'GF_LIBRARY')}
              className="rounded-lg border border-emerald-600/40 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white transition"
            >
              1. Entrance → Library
            </button>
            <button
              onClick={() => handlePresetTest('GF_ENTRANCE', 'GF_PLACEMENT')}
              className="rounded-lg border border-blue-600/40 bg-blue-950/40 px-2.5 py-1 text-[11px] font-semibold text-blue-300 hover:bg-blue-600 hover:text-white transition"
            >
              2. Entrance → Placement
            </button>
            <button
              onClick={() => handlePresetTest('GF_ENTRANCE', 'GF_LAB_1')}
              className="rounded-lg border border-indigo-600/40 bg-indigo-950/40 px-2.5 py-1 text-[11px] font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white transition"
            >
              3. Entrance → LAB 1
            </button>
            <button
              onClick={() => handlePresetTest('GF_LIBRARY', 'GF_SEMINAR')}
              className="rounded-lg border border-purple-600/40 bg-purple-950/40 px-2.5 py-1 text-[11px] font-semibold text-purple-300 hover:bg-purple-600 hover:text-white transition"
            >
              4. Library → Seminar Hall
            </button>
            <button
              onClick={() => handlePresetTest('GF_ROOM_101', 'GF_PRINCIPAL')}
              className="rounded-lg border border-amber-600/40 bg-amber-950/40 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-600 hover:text-white transition"
            >
              5. Classroom 101 → Principal
            </button>
            <button
              onClick={() => handlePresetTest('GF_ENTRANCE', 'GF_STEPS_CENTRAL')}
              className="rounded-lg border border-rose-600/40 bg-rose-950/40 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-600 hover:text-white transition"
            >
              6. Entrance → Central Stairs
            </button>
          </div>

          {/* Route Error Notice */}
          {routeError && (
            <div className="mt-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-center text-xs font-bold text-rose-300">
              {routeError}
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* MAIN NAVIGATION WORKSPACE: BLUEPRINT CANVAS + DIRECTIONS          */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT: BLUEPRINT VECTOR MAP CANVAS (COL 8) */}
          <div className="lg:col-span-8">
            <div
              className={`relative overflow-hidden rounded-2xl border border-indigo-900/90 bg-[#060a1c] shadow-2xl transition-all ${
                isFullscreen ? 'fixed inset-3 z-50' : 'h-[640px] sm:h-[720px]'
              }`}
              ref={containerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Floating Map Controls (Top Right) */}
              <div className="interactive-control absolute right-3 top-3 z-20 flex flex-col gap-1.5 rounded-xl border border-indigo-800/80 bg-[#0e1738]/90 p-1.5 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setZoom(z => Math.min(z + 0.2, 3))}
                  title="Zoom In"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-amber-400 hover:text-slate-950 transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(z => Math.max(z - 0.2, 0.6))}
                  title="Zoom Out"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-amber-400 hover:text-slate-950 transition"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetMap}
                  title="Reset View"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-indigo-600 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(f => !f)}
                  title="Toggle Fullscreen"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-indigo-600 transition"
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
              </div>

              {/* SECTION 5: EXACT COLOR SCHEME FLOATING LEGEND (Top Left) */}
              <div className="interactive-control absolute left-3 top-3 z-20 rounded-xl border border-indigo-800/80 bg-[#0c1433]/90 p-2.5 shadow-xl backdrop-blur-md">
                <span className="block text-[10px] font-black uppercase tracking-wider text-indigo-300">
                  Navigation Color Legend
                </span>
                <div className="mt-1.5 flex flex-col gap-1 text-[11px] font-bold">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-400"></span>
                    <span className="text-emerald-300">Source (Start Location)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-5 rounded bg-yellow-400 shadow-sm shadow-yellow-400"></span>
                    <span className="text-yellow-300">Walking Path (Corridor)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-rose-500 bg-rose-500/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                    </span>
                    <span className="text-rose-400">Stairs (Red Double Circle)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-blue-400" />
                    <span className="text-blue-300">Destination (Map Pin)</span>
                  </div>
                </div>
              </div>

              {/* Status Bar at Bottom */}
              <div className="absolute bottom-2 left-3 z-20 text-[10px] text-slate-400">
                <span>Pan: Click &amp; Drag • Zoom: Mouse Wheel or Controls • Click 📷 Camera Icon on room to see photo</span>
              </div>

              {/* SVG BLUEPRINT MAP VIEWPORT */}
              <svg
                viewBox="0 0 577 1024"
                className="h-full w-full cursor-grab active:cursor-grabbing select-none"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.15s ease-out'
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  const delta = e.deltaY < 0 ? 0.1 : -0.1;
                  setZoom(z => Math.max(0.6, Math.min(3.0, z + delta)));
                }}
              >
                <defs>
                  {/* Blueprint Grid Pattern */}
                  <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#10204d" strokeWidth="0.5" />
                  </pattern>

                  {/* Yellow Glowing Route Filter */}
                  <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#facc15" floodOpacity="0.8" />
                  </filter>

                  {/* Source Marker Pulse */}
                  <filter id="greenGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#22c55e" floodOpacity="0.9" />
                  </filter>

                  {/* Destination Marker Glow */}
                  <filter id="blueGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#3b82f6" floodOpacity="0.9" />
                  </filter>
                </defs>

                {/* Background Grid */}
                <rect width="577" height="1024" fill="#080e24" />
                <rect width="577" height="1024" fill="url(#cadGrid)" />

                {/* Optional Original Blueprint Scan Overlay */}
                {showBlueprintScan && (
                  <image
                    href="/images/navigation/campus_blueprint.jpg"
                    x="0"
                    y="0"
                    width="577"
                    height="1024"
                    opacity="0.45"
                    preserveAspectRatio="xMidYMid slice"
                  />
                )}

                {/* ========================================================= */}
                {/* 1. BLUEPRINT OUTER BUILDING WALLS & CORRIDORS             */}
                {/* ========================================================= */}
                {/* Outer Perimeter Wall */}
                <rect
                  x="12"
                  y="52"
                  width="553"
                  height="840"
                  rx="6"
                  fill="none"
                  stroke="#1d4ed8"
                  strokeWidth="6"
                />

                {/* Walkable Corridor Background Shading */}
                {/* South Corridor */}
                <rect x="96" y="765" width="384" height="26" fill="#131e42" opacity="0.6" />
                {/* West Corridor */}
                <rect x="94" y="154" width="28" height="620" fill="#131e42" opacity="0.6" />
                {/* East Corridor */}
                <rect x="462" y="154" width="22" height="620" fill="#131e42" opacity="0.6" />
                {/* North Corridor */}
                <rect x="22" y="142" width="540" height="28" fill="#131e42" opacity="0.6" />
                {/* Corridor 2 (Mid) */}
                <rect x="105" y="542" width="367" height="26" fill="#131e42" opacity="0.6" />

                {/* Dashed Corridor Centerlines (Preserving Blueprint Geometry) */}
                <path
                  d="M 22 154 L 565 154"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />
                <path
                  d="M 105 154 L 105 775"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />
                <path
                  d="M 472 154 L 472 775"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />
                <path
                  d="M 105 550 L 472 550"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />
                <path
                  d="M 105 775 L 472 775"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />
                <path
                  d="M 290 154 L 290 550"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />
                <path
                  d="M 290 775 L 290 870"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.8"
                />

                {/* Corridor Labels */}
                <text x="290" y="151" textAnchor="middle" fill="#60a5fa" fontSize="9" fontWeight="700" letterSpacing="2">
                  — CORRIDOR —
                </text>
                <text x="290" y="547" textAnchor="middle" fill="#60a5fa" fontSize="8" fontWeight="700" letterSpacing="1.5">
                  — CORRIDOR 2 —
                </text>
                <text x="290" y="771" textAnchor="middle" fill="#60a5fa" fontSize="8" fontWeight="700" letterSpacing="1.5">
                  — CORRIDOR 1 —
                </text>

                {/* ========================================================= */}
                {/* 2. ROOM BOUNDARIES, WALLS & LABELS                        */}
                {/* ========================================================= */}
                {adminLocations.map((loc) => {
                  const isSource = sourceCode === loc.node_code;
                  const isDest = destinationCode === loc.node_code;
                  const isStairs = loc.isStaircase;

                  // Wall styling based on room type
                  let wallFill = '#0f1738';
                  let wallStroke = '#2563eb';
                  if (loc.category === 'Sports Ground') {
                    wallFill = '#0b2426';
                    wallStroke = '#0d9488';
                  } else if (loc.category === 'Library') {
                    wallFill = '#1c1c3f';
                    wallStroke = '#6366f1';
                  } else if (isStairs) {
                    wallFill = '#2a1420';
                    wallStroke = '#ef4444';
                  }

                  return (
                    <g
                      key={loc.id}
                      className="cursor-pointer transition-all duration-200"
                      onClick={() => setActivePhotoLocation(loc)}
                    >
                      {/* Room Wall Boundary */}
                      <rect
                        x={loc.rx}
                        y={loc.ry}
                        width={loc.width}
                        height={loc.height}
                        rx="4"
                        fill={isSource ? '#064e3b' : isDest ? '#1e3a8a' : wallFill}
                        stroke={isSource ? '#22c55e' : isDest ? '#60a5fa' : wallStroke}
                        strokeWidth={isSource || isDest ? '3.5' : '2.5'}
                        className="hover:brightness-125 transition"
                      />

                      {/* Staircase Step Hatching */}
                      {isStairs && (
                        <g opacity="0.6">
                          {Array.from({ length: 6 }).map((_, i) => (
                            <line
                              key={i}
                              x1={loc.rx + 4}
                              y1={loc.ry + 4 + i * (loc.height / 7)}
                              x2={loc.rx + loc.width - 4}
                              y2={loc.ry + 4 + i * (loc.height / 7)}
                              stroke="#ef4444"
                              strokeWidth="1.5"
                            />
                          ))}
                        </g>
                      )}

                      {/* SECTION 7: STAIRS RED DOUBLE CIRCLE MARKER */}
                      {isStairs && (
                        <g transform={`translate(${loc.x}, ${loc.y})`}>
                          <circle r="9" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2.5" />
                          <circle r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                        </g>
                      )}

                      {/* Room Name Text */}
                      {!isStairs && (
                        <text
                          x={loc.x}
                          y={loc.height > 60 ? loc.y - 6 : loc.y + 2}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize={loc.width < 70 ? '8.5' : '10'}
                          fontWeight="700"
                          pointerEvents="none"
                        >
                          {loc.room_number || loc.name}
                        </text>
                      )}

                      {/* SECTION 3: SMALL IMAGE / GALLERY ICON BESIDE LABEL */}
                      <g
                        transform={`translate(${loc.x + (loc.width < 70 ? 16 : 24)}, ${loc.y - (loc.height > 60 ? 12 : 4)})`}
                        className="interactive-control cursor-pointer hover:scale-125 transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePhotoLocation(loc);
                        }}
                      >
                        <circle r="7.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                        <image
                          href="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%2338bdf8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'/><circle cx='12' cy='13' r='3'/></svg>"
                          x="-5"
                          y="-5"
                          width="10"
                          height="10"
                        />
                      </g>

                      {/* Small Door Indicator */}
                      <circle
                        cx={loc.door.x}
                        cy={loc.door.y}
                        r="2.5"
                        fill="#38bdf8"
                        opacity="0.8"
                      />
                    </g>
                  );
                })}

                {/* Central Multi-Flight Staircase Arrows Graphic */}
                <g opacity="0.8" pointerEvents="none">
                  {/* Up/Down Arrow Graphics on Central Grand Staircase */}
                  <path d="M 240 315 L 240 335 M 235 320 L 240 315 L 245 320" stroke="#ef4444" strokeWidth="2" fill="none" />
                  <path d="M 340 315 L 340 335 M 335 330 L 340 335 L 345 330" stroke="#ef4444" strokeWidth="2" fill="none" />
                  <path d="M 240 365 L 240 385 M 235 380 L 240 385 L 245 380" stroke="#ef4444" strokeWidth="2" fill="none" />
                  <path d="M 340 365 L 340 385 M 335 370 L 340 365 L 345 370" stroke="#ef4444" strokeWidth="2" fill="none" />
                </g>

                {/* Entrance Door Sign */}
                <g transform="translate(290, 885)" textAnchor="middle">
                  <rect x="-45" y="-12" width="90" height="24" rx="4" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
                  <text y="4" fill="#ffffff" fontSize="11" fontWeight="800">
                    ENTRANCE
                  </text>
                </g>

                {/* ========================================================= */}
                {/* 3. SECTION 5: NAVIGATION PATH & MARKERS                   */}
                {/* ========================================================= */}
                {activeRoute && routePointsString && (
                  <g>
                    {/* Background Route Shadow/Glow (Yellow Glow) */}
                    <polyline
                      points={routePointsString}
                      fill="none"
                      stroke="#ca8a04"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.5"
                    />

                    {/* SECTION 5: WALKING PATH - YELLOW ROUTE LINE */}
                    <polyline
                      points={routePointsString}
                      fill="none"
                      stroke="#facc15"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#routeGlow)"
                    />

                    {/* Animated Walking Marching Dash Overlay */}
                    <polyline
                      points={routePointsString}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="6 8"
                      className="animate-pulse"
                    />

                    {/* Simulation Walker Icon */}
                    {isSimulating && activeRoute.points[simStepIndex] && (
                      <g transform={`translate(${activeRoute.points[simStepIndex].x}, ${activeRoute.points[simStepIndex].y})`}>
                        <circle r="12" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />
                        <image
                          href="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='5' r='2'/><path d='m9 20 3-6 3 6'/><path d='m6 8 6 2 6-2'/><path d='M12 10v4'/></svg>"
                          x="-7"
                          y="-7"
                          width="14"
                          height="14"
                        />
                      </g>
                    )}
                  </g>
                )}

                {/* SECTION 5: SOURCE MARKER (GREEN) */}
                {sourceLoc && (
                  <g transform={`translate(${sourceLoc.x}, ${sourceLoc.y})`} filter="url(#greenGlow)">
                    <circle r="16" fill="none" stroke="#22c55e" strokeWidth="2.5" className="animate-ping" opacity="0.75" />
                    <circle r="12" fill="#15803d" stroke="#22c55e" strokeWidth="3" />
                    <circle r="5" fill="#ffffff" />
                    <text y="24" textAnchor="middle" fill="#4ade80" fontSize="10" fontWeight="800">
                      START
                    </text>
                  </g>
                )}

                {/* SECTION 5: DESTINATION MARKER (BLUE MAP-PIN ICON) */}
                {destLoc && (
                  <g transform={`translate(${destLoc.x}, ${destLoc.y - 12})`} filter="url(#blueGlow)">
                    <path
                      d="M 0 12 C -6 4, -8 0, -8 -6 A 8 8 0 0 1 8 -6 C 8 0, 6 4, 0 12 Z"
                      fill="#2563eb"
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <circle cx="0" cy="-6" r="3" fill="#ffffff" />
                    <text y="24" textAnchor="middle" fill="#60a5fa" fontSize="10" fontWeight="800">
                      DESTINATION
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* RIGHT: ROUTE SUMMARY & STEP-BY-STEP DIRECTIONS (COL 4) */}
          <div className="space-y-4 lg:col-span-4">
            {/* ROUTE SUMMARY CARD */}
            {activeRoute ? (
              <section className="rounded-2xl border border-indigo-900/80 bg-[#0e1633] p-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-indigo-900/60 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      Route Calculated
                    </span>
                    <h2 className="text-base font-black text-white">
                      {sourceLoc?.name} → {destLoc?.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => setIsSimulating(s => !s)}
                    className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300 transition"
                  >
                    {isSimulating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isSimulating ? 'Pause' : 'Simulate Walk'}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-indigo-900/60 bg-[#141e44] p-2.5">
                    <span className="block text-[10px] text-slate-400">Distance</span>
                    <span className="text-sm font-black text-white">{activeRoute.distanceMeters} m</span>
                  </div>
                  <div className="rounded-xl border border-indigo-900/60 bg-[#141e44] p-2.5">
                    <span className="block text-[10px] text-slate-400">Est. Walk</span>
                    <span className="text-sm font-black text-amber-400">~{activeRoute.etaMinutes} min</span>
                  </div>
                  <div className="rounded-xl border border-indigo-900/60 bg-[#141e44] p-2.5">
                    <span className="block text-[10px] text-slate-400">Steps</span>
                    <span className="text-sm font-black text-emerald-400">~{activeRoute.stepsCount}</span>
                  </div>
                </div>

                {/* SECTION 8: STEP-BY-STEP GENERATED NAVIGATION DIRECTIONS */}
                <div className="mt-4">
                  <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                    Step-by-Step Walking Directions
                  </h3>
                  <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1">
                    {directions.map((step, idx) => (
                      <div
                        key={idx}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          step.color === 'emerald'
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                            : step.color === 'blue'
                            ? 'border-blue-500/40 bg-blue-500/10 text-blue-200'
                            : step.color === 'rose'
                            ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                            : 'border-indigo-900/60 bg-[#141e44] text-slate-200'
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900/80 text-[10px] font-black">
                          {idx + 1}
                        </span>
                        <p className="flex-1 text-[11px] leading-relaxed">{step.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ) : (
              <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-800/80 bg-[#0e1633]/60 p-8 text-center">
                <Navigation className="mb-3 h-10 w-10 text-indigo-400/60" />
                <h3 className="text-sm font-bold text-white">Ready for Navigation</h3>
                <p className="mt-1 max-w-xs text-xs text-indigo-200/70">
                  Select your current source location and destination above, then click <strong>FIND ROUTE</strong> to generate corridor-accurate walking directions.
                </p>
              </section>
            )}

            {/* QUICK CAMPUS DIRECTORY LIST */}
            <section className="rounded-2xl border border-indigo-900/80 bg-[#0e1633] p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-indigo-900/60 pb-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-white">
                  Campus Location Directory
                </h3>
                <span className="rounded-full bg-indigo-900/60 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                  {adminLocations.length} Places
                </span>
              </div>

              {/* Category Filter Chips */}
              <div className="mt-2.5 flex flex-wrap gap-1">
                {['All', 'Classroom', 'Laboratory', 'Office', 'Staircase', 'Sports Ground'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-bold transition ${
                      categoryFilter === cat
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#141e44] text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {adminLocations
                  .filter(l => categoryFilter === 'All' || l.category === categoryFilter)
                  .map(loc => (
                    <div
                      key={loc.id}
                      className="flex items-center justify-between rounded-xl border border-indigo-950 bg-[#121c3d] p-2 hover:border-indigo-700 transition"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-white">{loc.name}</span>
                        <span className="text-[10px] text-slate-400">{loc.category} • {loc.room_number}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActivePhotoLocation(loc)}
                          title="View Photograph"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-900/40 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 transition"
                        >
                          <Camera className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDestinationCode(loc.node_code);
                            setDestSearch(loc.name);
                            handleCalculateRoute(sourceCode, loc.node_code);
                          }}
                          title="Navigate Here"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-900/40 text-blue-300 hover:bg-blue-400 hover:text-slate-950 transition"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* =================================================================== */}
      {/* SECTION 3: LOCATION PHOTOGRAPH MODAL POPUP                          */}
      {/* =================================================================== */}
      {activePhotoLocation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setActivePhotoLocation(null)}
        >
          <div
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-indigo-700/80 bg-[#0e1633] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActivePhotoLocation(null)}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 text-white hover:bg-rose-600 transition"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Photo Container */}
            <div className="relative h-64 w-full overflow-hidden rounded-xl border border-indigo-900 bg-slate-950">
              <img
                src={activePhotoLocation.photo}
                alt={activePhotoLocation.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/static/images/placeholder_node.jpg';
                }}
              />
              <span className="absolute bottom-2 left-2 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-400 backdrop-blur-sm">
                {activePhotoLocation.category}
              </span>
            </div>

            {/* Location Details */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-white">{activePhotoLocation.name}</h3>
                <span className="rounded-md bg-indigo-900/60 px-2 py-0.5 text-xs font-bold text-indigo-300">
                  {activePhotoLocation.room_number}
                </span>
              </div>
              <p className="mt-1 text-xs text-indigo-300/80">
                {activePhotoLocation.building} • {activePhotoLocation.floor}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {activePhotoLocation.description || 'Verified college campus location with real-time indoor navigation access.'}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="mt-5 flex items-center justify-between border-t border-indigo-900/60 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSourceCode(activePhotoLocation.node_code);
                    setSourceSearch(activePhotoLocation.name);
                    setActivePhotoLocation(null);
                    handleCalculateRoute(activePhotoLocation.node_code, destinationCode);
                  }}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-white transition"
                >
                  Set as Source
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDestinationCode(activePhotoLocation.node_code);
                    setDestSearch(activePhotoLocation.name);
                    setActivePhotoLocation(null);
                    handleCalculateRoute(sourceCode, activePhotoLocation.node_code);
                  }}
                  className="rounded-xl border border-blue-500/40 bg-blue-500/10 px-3 py-2 text-xs font-bold text-blue-300 hover:bg-blue-500 hover:text-white transition"
                >
                  Set as Destination
                </button>
              </div>

              {isMainAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLocation(activePhotoLocation);
                    setShowAdminEditModal(true);
                  }}
                  className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition"
                >
                  Edit / Upload Photo
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SECTION 10: MAIN ADMIN EDIT & PHOTO UPLOAD MODAL                    */}
      {/* =================================================================== */}
      {showAdminEditModal && editingLocation && isMainAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setShowAdminEditModal(false)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-amber-400/60 bg-[#121c3d] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-indigo-900 pb-3">
              <h3 className="text-base font-black text-white">
                Main Admin: Edit Location Details
              </h3>
              <button
                onClick={() => setShowAdminEditModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAdminSave} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300">Location Name</label>
                <input
                  type="text"
                  required
                  value={editingLocation.name}
                  onChange={(e) => setEditingLocation({ ...editingLocation, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-indigo-800 bg-[#162248] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300">Category</label>
                <input
                  type="text"
                  required
                  value={editingLocation.category}
                  onChange={(e) => setEditingLocation({ ...editingLocation, category: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-indigo-800 bg-[#162248] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300">Photograph URL</label>
                <input
                  type="text"
                  required
                  value={editingLocation.photo}
                  onChange={(e) => setEditingLocation({ ...editingLocation, photo: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-indigo-800 bg-[#162248] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-slate-400">Available: /images/navigation/entrance_ce.jpg, room_101.jpg, etc.</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300">Description</label>
                <textarea
                  rows="3"
                  value={editingLocation.description}
                  onChange={(e) => setEditingLocation({ ...editingLocation, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-indigo-800 bg-[#162248] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-indigo-900 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdminEditModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition"
                >
                  Save &amp; Update Map
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
