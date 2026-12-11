import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  Compass,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  X,
  ShieldCheck,
  Eye,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  Repeat,
  Sparkles,
  GraduationCap,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  FIRST_FLOOR_LOCATIONS,
  FIRST_FLOOR_GRAPH_NODES,
  FIRST_FLOOR_EDGES,
  STAIRCASE_TRANSITIONS,
} from '../data/firstFloorNavigation';

// =========================================================================
// 1. BLUEPRINT LOCATIONS: Pixel-calibrated to 577 x 1024 Blueprint Scan
// =========================================================================
export const BLUEPRINT_LOCATIONS = [
  // --- TOP ROW (y: 69 - 154) ---
  {
    id: 'gf-library',
    node_code: 'GF_LIBRARY',
    name: 'Library Block',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Library',
    description: 'Central Library Block, digital repository, reading halls and reference collection',
    room_number: 'Library Block',
    x: 72, y: 112, width: 99, height: 85, rx: 23, ry: 69,
    door: { x: 72, y: 154 },
    photo: '/images/navigation/computer_lab_1.jpg',
    corridorNode: 'c_n_libr',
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
    x: 184, y: 112, width: 122, height: 85, rx: 123, ry: 69,
    door: { x: 176, y: 154 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_n_banw',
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
    x: 325, y: 112, width: 111, height: 85, rx: 269, ry: 69,
    door: { x: 328, y: 154 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_n_bane',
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
    x: 396, y: 166, width: 53, height: 22, rx: 370, ry: 155,
    door: { x: 396, y: 172 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_n_106',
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
    x: 420, y: 89, width: 78, height: 40, rx: 381, ry: 69,
    door: { x: 459, y: 95 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_n_108',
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
    x: 420, y: 132, width: 78, height: 45, rx: 381, ry: 109,
    door: { x: 459, y: 140 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_n_106_pocket',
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
    x: 520, y: 89, width: 87, height: 40, rx: 477, ry: 69,
    door: { x: 477, y: 95 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_n_108',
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
    x: 520, y: 132, width: 87, height: 45, rx: 477, ry: 109,
    door: { x: 477, y: 140 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_n_106_pocket',
  },

  // --- SECOND TIER (y: 190 - 320) ---
  {
    id: 'gf-caed',
    node_code: 'GF_CAED_LAB',
    name: 'CAED Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computer Aided Engineering Drawing (CAED) & Design Studio',
    room_number: 'CAED Lab',
    x: 44, y: 255, width: 42, height: 130, rx: 23, ry: 190,
    door: { x: 65, y: 215 },
    photo: '/images/navigation/computer_lab_1.jpg',
    corridorNode: 'c_caed_door',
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
    x: 118, y: 242, width: 63, height: 103, rx: 87, ry: 190,
    door: { x: 87, y: 278 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_103_door',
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
    x: 214, y: 242, width: 128, height: 103, rx: 150, ry: 190,
    door: { x: 292, y: 307 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_um_cent',
  },
  {
    id: 'gf-stairs-banana',
    node_code: 'GF_STEPS_TOP_W',
    name: 'Stairs (Open Ground NW Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'North-West Open Ground Stairs connecting Ground Floor to 1st Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 209, y: 184, width: 53, height: 15, rx: 182, ry: 174,
    door: { x: 209, y: 174 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_n_ground_steps',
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
    x: 355, y: 242, width: 97, height: 103, rx: 306, ry: 190,
    door: { x: 388, y: 307 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_um_stpe',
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
    x: 432, y: 215, width: 58, height: 50, rx: 403, ry: 190,
    door: { x: 461, y: 215 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_e_110',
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
    x: 432, y: 266, width: 58, height: 53, rx: 403, ry: 240,
    door: { x: 461, y: 275 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_e_104',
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
    x: 522, y: 215, width: 83, height: 50, rx: 481, ry: 190,
    door: { x: 481, y: 204 },
    photo: '/images/navigation/chemistry_staff.jpg',
    corridorNode: 'c_e_110',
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
    x: 522, y: 266, width: 83, height: 53, rx: 481, ry: 240,
    door: { x: 481, y: 275 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_e_104',
  },

  // --- CENTRAL STAIRCASE & WASHROOMS TIER (y: 320 - 430) ---
  {
    id: 'gf-girls-washroom',
    node_code: 'GF_GIRLS_WASH',
    name: 'Girls Washroom',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Restroom',
    description: 'Ladies Restroom & Sanitary Amenities',
    room_number: 'Girls Washroom',
    x: 156, y: 362, width: 68, height: 83, rx: 122, ry: 320,
    door: { x: 190, y: 360 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_c_wash_g',
  },
  {
    id: 'gf-central-stairs',
    node_code: 'GF_STEPS_CENTRAL',
    name: 'Central Grand Staircase',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Main 4-flight Central Grand Staircase connecting Ground Floor to 1st Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 294, y: 368, width: 173, height: 95, rx: 208, ry: 320,
    door: { x: 292, y: 310 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_um_cent',
    stairMarkers: [
      { x: 226, y: 330 },
      { x: 359, y: 330 },
      { x: 226, y: 386 },
      { x: 359, y: 386 },
    ],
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
    x: 431, y: 378, width: 62, height: 50, rx: 400, ry: 353,
    door: { x: 400, y: 368 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_c_wash_b',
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
    x: 524, y: 392, width: 79, height: 77, rx: 485, ry: 353,
    door: { x: 485, y: 368 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_plce',
  },

  // --- CHEMISTRY & THIRD TIER (y: 358 - 560) ---
  {
    id: 'gf-chem-lab',
    node_code: 'GF_CHEM_LAB',
    name: 'Chemistry Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Engineering Chemistry Laboratory with safety stations & reagents',
    room_number: 'Chemistry Lab',
    x: 58, y: 408, width: 70, height: 99, rx: 23, ry: 358,
    door: { x: 93, y: 372 },
    photo: '/images/navigation/chemistry_lab.jpg',
    corridorNode: 'c_w_chlb',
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
    x: 58, y: 508, width: 70, height: 103, rx: 23, ry: 457,
    door: { x: 93, y: 545 },
    photo: '/images/navigation/room_101.jpg',
    corridorNode: 'c_w_101',
  },
  {
    id: 'gf-chem-staff',
    node_code: 'GF_CHEM_STAFF',
    name: 'Chemistry Staff',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: 'Department of Chemistry Faculty and Research Staff Room',
    room_number: 'Chemistry Staff',
    x: 158, y: 456, width: 68, height: 51, rx: 124, ry: 431,
    door: { x: 124, y: 446 },
    photo: '/images/navigation/chemistry_staff.jpg',
    corridorNode: 'c_w_chstaff',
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
    x: 158, y: 520, width: 68, height: 77, rx: 124, ry: 482,
    door: { x: 124, y: 545 },
    photo: '/images/navigation/room_102.jpg',
    corridorNode: 'c_w_101',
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
    x: 295, y: 495, width: 207, height: 128, rx: 192, ry: 431,
    door: { x: 292, y: 559 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_m_cent',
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
    x: 430, y: 495, width: 63, height: 128, rx: 399, ry: 431,
    door: { x: 462, y: 545 },
    photo: '/images/navigation/computer_lab_2.jpg',
    corridorNode: 'c_e_lab3',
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
    x: 524, y: 520, width: 79, height: 180, rx: 485, ry: 430,
    door: { x: 485, y: 584 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_mid',
  },

  // --- MIDDLE CORRIDOR STAIRS ---
  {
    id: 'gf-stairs-corridor2-w',
    node_code: 'GF_STEPS_MID_W',
    name: 'Stairs (Middle West Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Middle Corridor West Staircase to Upper Floor',
    room_number: 'Stairs',
    isStaircase: true,
    x: 197, y: 571, width: 58, height: 22, rx: 168, ry: 560,
    door: { x: 197, y: 584 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_m_stpw',
  },
  {
    id: 'gf-stairs-corridor2-e',
    node_code: 'GF_STEPS_MID_E',
    name: 'Stairs (Middle East Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Middle Corridor East Staircase leading down to Kabaddi Ground',
    room_number: 'Stairs',
    isStaircase: true,
    x: 309, y: 601, width: 58, height: 22, rx: 280, ry: 590,
    door: { x: 309, y: 584 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_m_stpe',
  },

  // --- FOURTH TIER (y: 609 - 815) ---
  {
    id: 'gf-lab-2',
    node_code: 'GF_LAB_2',
    name: 'LAB 2',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computer Programming, Data Structures & Object Oriented Programming Lab 2',
    room_number: 'LAB 2',
    x: 59, y: 666, width: 72, height: 115, rx: 23, ry: 609,
    door: { x: 95, y: 625 },
    photo: '/images/navigation/computer_lab_2.jpg',
    corridorNode: 'c_w_lab2',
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
    x: 59, y: 806, width: 72, height: 164, rx: 23, ry: 724,
    door: { x: 95, y: 742 },
    photo: '/images/navigation/computer_lab_1.jpg',
    corridorNode: 'c_w_lab1',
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
    x: 158, y: 662, width: 67, height: 106, rx: 125, ry: 609,
    door: { x: 125, y: 625 },
    photo: '/images/navigation/cse_staff_room.jpg',
    corridorNode: 'c_w_lab2',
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
    x: 158, y: 754, width: 67, height: 77, rx: 125, ry: 715,
    door: { x: 125, y: 775 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_w_store',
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
    x: 296, y: 700, width: 208, height: 183, rx: 192, ry: 609,
    door: { x: 291, y: 792 },
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridorNode: 'c_s_entr',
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
    x: 431, y: 638, width: 63, height: 59, rx: 400, ry: 609,
    door: { x: 463, y: 622 },
    photo: '/images/chamber.jpg',
    corridorNode: 'c_e_ech',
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
    x: 431, y: 697, width: 63, height: 59, rx: 400, ry: 668,
    door: { x: 463, y: 682 },
    photo: '/images/chamber.jpg',
    corridorNode: 'c_e_cseh',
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
    x: 431, y: 760, width: 63, height: 65, rx: 400, ry: 727,
    door: { x: 463, y: 742 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_welf',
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
    x: 524, y: 712, width: 79, height: 205, rx: 485, ry: 610,
    door: { x: 485, y: 795 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_e_office',
  },

  // --- BOTTOM TIER (y: 815 - 888) & MAIN ENTRANCE ---
  {
    id: 'gf-aids-hod',
    node_code: 'GF_AIDS_HOD',
    name: 'AIDS HOD Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: 'Artificial Intelligence & Data Science Department HOD Executive Chamber',
    room_number: 'AIDS HOD Room',
    x: 127, y: 851, width: 65, height: 73, rx: 95, ry: 815,
    door: { x: 112, y: 815 },
    photo: '/images/navigation/aids_room.jpg',
    corridorNode: 'c_s_aids',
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
    x: 193, y: 851, width: 66, height: 73, rx: 160, ry: 815,
    door: { x: 208, y: 815 },
    photo: '/images/navigation/office.jpg',
    corridorNode: 'c_s_curr',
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
    x: 376, y: 851, width: 41, height: 73, rx: 356, ry: 815,
    door: { x: 376, y: 815 },
    photo: '/images/navigation/lab_near_steps.jpg',
    corridorNode: 'c_s_step',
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
    x: 480, y: 851, width: 167, height: 73, rx: 397, ry: 815,
    door: { x: 472, y: 815 },
    photo: '/images/chamber.jpg',
    corridorNode: 'c_e_bot',
  },
  {
    id: 'gf-entrance',
    node_code: 'GF_ENTRANCE',
    name: 'Entrance',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Campus Gate',
    description: 'Main Campus Portal & Entrance Foyer',
    room_number: 'Entrance',
    x: 291, y: 911, width: 130, height: 46, rx: 226, ry: 888,
    door: { x: 291, y: 888 },
    photo: '/images/navigation/entrance_ce.jpg',
    corridorNode: 'd_entrance',
  },
];

// Combined multi-floor room catalog (declared after BLUEPRINT_LOCATIONS)
export const ALL_BLUEPRINT_LOCATIONS = [
  ...BLUEPRINT_LOCATIONS,
  ...FIRST_FLOOR_LOCATIONS,
];

// =========================================================================
// 2. CORRIDOR NAVIGATION GRAPH (EXACT WALKWAYS, TURNS, CURVES & ENDPOINTS)
// =========================================================================
export const CORRIDOR_GRAPH_NODES = {
  // Bottom Corridor (y = 790, centered on dashed walkway) & Main Entrance
  'c_w_bot':      { x: 111, y: 790, name: 'South-West Corridor Corner (LAB 1 / AIDS HOD)' },
  'c_s_aids':     { x: 115, y: 790, name: 'Bottom Corridor (AIDS HOD Door)' },
  'c_s_curr':     { x: 220, y: 790, name: 'Bottom Corridor (Current Room)' },
  'c_s_entr':     { x: 291, y: 790, name: 'Main Entrance Foyer Junction' },
  'c_s_step':     { x: 376, y: 790, name: 'Bottom Corridor (Entrance Steps)' },
  'c_e_bot':      { x: 469, y: 790, name: 'South-East Corridor End (Principal Chamber / Office)' },
  'd_entrance':   { x: 291, y: 888, name: 'Main Entrance Gate' },

  // Lower West Vertical Corridor (x = 111, running y = 591 to y = 790)
  'c_w_store':    { x: 111, y: 775, name: 'West Corridor (Store Room)' },
  'c_w_lab1':     { x: 111, y: 730, name: 'West Corridor (LAB 1 Door)' },
  'c_w_lab2':     { x: 111, y: 695, name: 'West Corridor (LAB 2 & CSE Staff)' },
  'c_w_mid_s':    { x: 111, y: 591, name: 'Lower-West / Mid Corridor Turn' },
  'c_w_mid_e':    { x: 111, y: 574, name: 'Mid Corridor West Step' },

  // Upper West Vertical Corridor (x = 107, running y = 310 to y = 574)
  'c_w_mid':      { x: 107, y: 574, name: 'West Corridor / Mid Corridor Junction' },
  'c_w_mid_n':    { x: 107, y: 566, name: 'Upper-West / Mid Corridor Bend' },
  'c_w_101':      { x: 107, y: 540, name: 'West Corridor (Classrooms 101 & 102)' },
  'c_w_chstaff':  { x: 107, y: 446, name: 'West Corridor (Chemistry Staff)' },
  'c_w_chlb':     { x: 107, y: 435, name: 'West Corridor (Chemistry Lab)' },
  'c_w_lwr_stair':{ x: 107, y: 417, name: 'West Corridor / Lower Staircase Corridor' },
  'c_w_upper':    { x: 107, y: 310, name: 'Upper-West Corridor Bend' },

  // CAED / Room 103 Offset Passage (x = 76 turning East onto y = 310)
  'c_caed_turn':  { x: 76,  y: 310, name: 'CAED Corner Turn' },
  'c_103_door':   { x: 76,  y: 278, name: 'CAED / Room 103 Passage (Room 103)' },
  'c_caed_door':  { x: 76,  y: 265, name: 'CAED / Room 103 Passage (CAED Lab)' },
  'c_n_caed':     { x: 76,  y: 171, name: 'Top Corridor / CAED Junction' },

  // East Vertical Corridor (x = 469, running y = 95 to y = 790)
  'c_e_office':   { x: 469, y: 775, name: 'East Corridor (Office Door)' },
  'c_e_welf':     { x: 469, y: 742, name: 'East Corridor (Student Welfare)' },
  'c_e_cseh':     { x: 469, y: 682, name: 'East Corridor (CSE HOD Room)' },
  'c_e_ech':      { x: 469, y: 622, name: 'East Corridor (E&C HOD Room)' },
  'c_e_mid':      { x: 469, y: 566, name: 'East Corridor / Mid Corridor End (Seminar Hall)' },
  'c_e_lab3':     { x: 469, y: 545, name: 'East Corridor (LAB 3)' },
  'c_e_plce':     { x: 469, y: 435, name: 'East Corridor (Placement Office Door)' },
  'c_e_lwr_stair':{ x: 469, y: 417, name: 'East Corridor / Lower Staircase Corridor' },
  'c_e_upper':    { x: 469, y: 310, name: 'Upper-East Corridor Junction' },
  'c_e_104':      { x: 469, y: 266, name: 'East Wing (Classrooms 104 & 105)' },
  'c_e_110':      { x: 469, y: 215, name: 'East Wing (Classroom 110 & Staff Room)' },

  // Upper-Mid & Lower-Staircase Corridors (y = 310 & y = 417)
  'c_um_stpw':    { x: 199, y: 310, name: 'Central Stairs North-West Landing' },
  'c_um_cent':    { x: 292, y: 310, name: 'Upper-Mid Central Junction' },
  'c_um_stpe':    { x: 389, y: 310, name: 'Central Stairs North-East Landing' },
  'c_stair_bot_w':{ x: 199, y: 417, name: 'Central Stairs South-West Landing' },
  'c_stair_bot_e':{ x: 389, y: 417, name: 'Central Stairs South-East Landing' },

  // Central Vertical Washroom Corridors (middle walkways beside washrooms)
  'c_c_wash_g':   { x: 199, y: 355, name: 'Central Corridor (Girls Washroom, Right Side)' },
  'c_c_wash_b':   { x: 389, y: 355, name: 'Central Corridor (Boys Washroom, Left Side)' },

  // Mid Corridor (dotted stair-bypass S-bend: y = 591 west, jog at x = 259, y = 566 east)
  'c_mid_w_end':  { x: 25,  y: 574, name: 'Mid Corridor West Gate' },
  'c_m_stpw':     { x: 197, y: 591, name: 'Mid Corridor (West Steps)' },
  'c_m_jog_s':    { x: 259, y: 591, name: 'Mid Corridor Center Jog South' },
  'c_m_cent':     { x: 259, y: 566, name: 'Mid Corridor Center (Middle Courtyard)' },
  'c_m_stpe':     { x: 309, y: 566, name: 'Mid Corridor (East Steps)' },

  // Top Corridor (y = 171) & North Room Pockets
  'c_n_west_end': { x: 25,  y: 171, name: 'Top Corridor West End' },
  'c_n_libr':     { x: 72,  y: 171, name: 'Top Corridor (Library Block)' },
  'c_n_banw':        { x: 176, y: 171, name: 'Top Corridor (Banana Ground West)' },
  'c_n_ground_steps':{ x: 209, y: 171, name: 'Top Corridor (Open Ground NW Steps)' },
  'c_n_cent':        { x: 292, y: 171, name: 'Top Central Junction' },
  'c_n_bane':     { x: 328, y: 171, name: 'Top Corridor (Banana Ground East)' },
  'c_n_106':      { x: 400, y: 171, name: 'Top Corridor (East Stairs)' },
  'c_n_east_junc':{ x: 469, y: 171, name: 'Top-East Corridor Junction' },
  'c_n_east_end': { x: 554, y: 171, name: 'Top Corridor East End' },
  'c_n_106_pocket':{ x: 469, y: 132, name: 'North Wing (Classrooms 106 & 107)' },
  'c_n_108':      { x: 469, y: 95,  name: 'North Wing End (Classrooms 108 & 109)' },
};

export const CORRIDOR_EDGES = [
  // Bottom Corridor (y = 790) & Entrance
  ['c_w_bot', 'c_s_aids'],
  ['c_s_aids', 'c_s_curr'],
  ['c_s_curr', 'c_s_entr'],
  ['c_s_entr', 'd_entrance'],
  ['c_s_entr', 'c_s_step'],
  ['c_s_step', 'c_e_bot'],

  // West Vertical Corridor (x = 111 lower, x = 107 upper)
  ['c_w_bot', 'c_w_store'],
  ['c_w_store', 'c_w_lab1'],
  ['c_w_lab1', 'c_w_lab2'],
  ['c_w_lab2', 'c_w_mid_s'],
  ['c_w_mid_s', 'c_w_mid_e'],
  ['c_w_mid_e', 'c_w_mid'],
  ['c_w_mid', 'c_w_mid_n'],
  ['c_w_mid_n', 'c_w_101'],
  ['c_w_101', 'c_w_chstaff'],
  ['c_w_chstaff', 'c_w_chlb'],
  ['c_w_chlb', 'c_w_lwr_stair'],

  // CAED / 103 L-Curve Turn (x = 76 -> y = 310 -> x = 107)
  ['c_w_upper', 'c_caed_turn'],
  ['c_caed_turn', 'c_103_door'],
  ['c_103_door', 'c_caed_door'],
  ['c_caed_door', 'c_n_caed'],

  // Upper-Mid Corridor (y = 310) & Center Courtyard Passage (x = 292)
  ['c_w_upper', 'c_um_stpw'],
  ['c_um_stpw', 'c_um_cent'],
  ['c_um_cent', 'c_um_stpe'],
  ['c_um_cent', 'c_n_cent'],
  ['c_um_stpe', 'c_e_upper'],

  // Lower approach to the marked washroom bypass (y = 417)
  ['c_w_lwr_stair', 'c_stair_bot_w'],
  // The south side of the stair block is not a through corridor. Washroom
  // routes must go up the marked side passages and across the upper landing.
  ['c_stair_bot_e', 'c_e_lwr_stair'],

  // Central Vertical Washroom Corridors (middle walkways)
  ['c_um_stpw', 'c_c_wash_g'],
  ['c_c_wash_g', 'c_stair_bot_w'],
  ['c_um_stpe', 'c_c_wash_b'],
  ['c_c_wash_b', 'c_stair_bot_e'],

  // East Vertical Corridor (x = 469, continuous y = 171 to y = 790)
  ['c_e_bot', 'c_e_office'],
  ['c_e_office', 'c_e_welf'],
  ['c_e_welf', 'c_e_cseh'],
  ['c_e_cseh', 'c_e_ech'],
  ['c_e_ech', 'c_e_mid'],
  ['c_e_mid', 'c_e_lab3'],
  ['c_e_lab3', 'c_e_plce'],
  ['c_e_plce', 'c_e_lwr_stair'],
  // East upper wing (Room 104/105/110/Staff) closes at a dead-end wall on its south side
  // and must be entered from Top Corridor (c_n_east_junc) via the central dotted passage.
  ['c_e_104', 'c_e_110'],
  ['c_e_110', 'c_n_east_junc'],

  // Mid Horizontal Corridor (dotted stair-bypass along y = 591 -> x = 259 -> y = 566)
  ['c_mid_w_end', 'c_w_mid'],
  ['c_w_mid_s', 'c_m_stpw'],
  ['c_m_stpw', 'c_m_jog_s'],
  ['c_m_jog_s', 'c_m_cent'],
  ['c_m_cent', 'c_m_stpe'],
  ['c_m_stpe', 'c_e_mid'],

  // Top Horizontal Corridor (y = 171) & North Room Spur
  ['c_n_west_end', 'c_n_libr'],
  ['c_n_libr', 'c_n_caed'],
  ['c_n_caed', 'c_n_banw'],
  ['c_n_banw', 'c_n_ground_steps'],
  ['c_n_ground_steps', 'c_n_cent'],
  ['c_n_cent', 'c_n_bane'],
  ['c_n_bane', 'c_n_106'],
  ['c_n_106', 'c_n_east_junc'],
  ['c_n_east_junc', 'c_n_east_end'],
  ['c_n_east_junc', 'c_n_106_pocket'],
  ['c_n_106_pocket', 'c_n_108'],
];

// =========================================================================
// 3. DIJKSTRA SHORTEST PATH + MULTI-FLOOR STAIRCASE BRIDGE + CURVED BUILDER
// =========================================================================
export function findSingleFloorRoute(startNodeKey, endNodeKey, graphNodes, graphEdges) {
  if (!startNodeKey || !endNodeKey || !graphNodes?.[startNodeKey] || !graphNodes?.[endNodeKey]) {
    return null;
  }
  if (startNodeKey === endNodeKey) {
    const pt = graphNodes[startNodeKey];
    return { pathKeys: [startNodeKey], points: [{ ...pt, key: startNodeKey }], distancePx: 0, distanceMeters: 0, stepsCount: 0, etaMinutes: '0.0' };
  }

  const adj = {};
  for (const [u, v] of graphEdges) {
    if (!graphNodes[u] || !graphNodes[v]) continue;
    if (!adj[u]) adj[u] = [];
    if (!adj[v]) adj[v] = [];
    const d = Math.hypot(graphNodes[u].x - graphNodes[v].x, graphNodes[u].y - graphNodes[v].y);
    adj[u].push({ node: v, dist: d });
    adj[v].push({ node: u, dist: d });
  }

  const dist = {};
  const prev = {};
  const unvisited = new Set(Object.keys(graphNodes));

  for (const k of Object.keys(graphNodes)) {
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

    for (const edge of adj[curr] || []) {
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

  const points = pathKeys.map((k) => ({ ...graphNodes[k], key: k }));
  const distanceMeters = Math.max(8, Math.round(dist[endNodeKey] * 0.25));
  const stepsCount = Math.round(distanceMeters / 0.75);
  const etaMinutes = (distanceMeters / (1.2 * 60)).toFixed(1);

  return { pathKeys, points, distancePx: dist[endNodeKey], distanceMeters, stepsCount, etaMinutes };
}

export function findShortestCorridorRoute(startNodeKey, endNodeKey) {
  return findSingleFloorRoute(startNodeKey, endNodeKey, CORRIDOR_GRAPH_NODES, CORRIDOR_EDGES);
}

export function findMultiFloorRoute(sourceLoc, destLoc) {
  if (!sourceLoc || !destLoc) return null;
  const sFloor = sourceLoc.floor || 'Ground Floor';
  const dFloor = destLoc.floor || 'Ground Floor';

  if (sFloor === dFloor) {
    const isGround = sFloor === 'Ground Floor';
    const graphNodes = isGround ? CORRIDOR_GRAPH_NODES : FIRST_FLOOR_GRAPH_NODES;
    const graphEdges = isGround ? CORRIDOR_EDGES : FIRST_FLOOR_EDGES;
    const single = findSingleFloorRoute(sourceLoc.corridorNode, destLoc.corridorNode, graphNodes, graphEdges);
    if (!single) return null;

    const simFrames = single.points.map((pt) => ({
      ...pt,
      floor: sFloor,
      phase: isGround ? 'yellow' : 'green',
    }));

    return {
      ...single,
      mode: isGround ? 'same-ground' : 'same-first',
      floors: [sFloor],
      groundRoute: isGround ? single : null,
      firstRoute: isGround ? null : single,
      transition: null,
      simFrames,
    };
  }

  // Multi-floor Dijkstra across connected Ground <-> First staircase shafts
  const isUpward = sFloor === 'Ground Floor' && dFloor === 'First Floor';
  let bestPlan = null;

  for (const t of STAIRCASE_TRANSITIONS) {
    const gfLeg = isUpward
      ? findSingleFloorRoute(sourceLoc.corridorNode, t.gfNode, CORRIDOR_GRAPH_NODES, CORRIDOR_EDGES)
      : findSingleFloorRoute(t.gfNode, destLoc.corridorNode, CORRIDOR_GRAPH_NODES, CORRIDOR_EDGES);
    const ffLeg = isUpward
      ? findSingleFloorRoute(t.ffNode, destLoc.corridorNode, FIRST_FLOOR_GRAPH_NODES, FIRST_FLOOR_EDGES)
      : findSingleFloorRoute(sourceLoc.corridorNode, t.ffNode, FIRST_FLOOR_GRAPH_NODES, FIRST_FLOOR_EDGES);

    if (!gfLeg || !ffLeg) continue;

    const totalCostPx = gfLeg.distancePx + ffLeg.distancePx + t.climbMeters * 4;
    if (!bestPlan || totalCostPx < bestPlan.totalCostPx) {
      bestPlan = { t, gfLeg, ffLeg, totalCostPx };
    }
  }

  if (!bestPlan) return null;

  const { t, gfLeg, ffLeg } = bestPlan;
  const gfLegMeters = gfLeg.points.length <= 1 ? 0 : gfLeg.distanceMeters;
  const ffLegMeters = ffLeg.points.length <= 1 ? 0 : ffLeg.distanceMeters;
  const distanceMeters = Math.max(8, gfLegMeters + t.climbMeters + ffLegMeters);
  const stepsCount = Math.round(distanceMeters / 0.75);
  const etaMinutes = (distanceMeters / (1.2 * 60)).toFixed(1);

  const transition = {
    ...t,
    direction: isUpward ? 'UP' : 'DOWN',
    fromFloor: isUpward ? 'Ground Floor' : 'First Floor',
    toFloor: isUpward ? 'First Floor' : 'Ground Floor',
    instruction: isUpward
      ? 'STAIRCASE AHEAD – GO UPSTAIRS TO FIRST FLOOR'
      : 'STAIRCASE AHEAD – GO DOWNSTAIRS TO GROUND FLOOR',
    shortInstruction: isUpward ? 'Go Upstairs – First Floor' : 'Go Downstairs – Ground Floor',
  };

  const simFrames = isUpward
    ? [
        ...gfLeg.points.map((pt) => ({ ...pt, floor: 'Ground Floor', phase: 'yellow' })),
        { ...t.gfMarker, key: t.gfNode, floor: 'Ground Floor', phase: 'red', isTransition: true },
        { ...t.ffMarker, key: t.ffNode, floor: 'First Floor', phase: 'red', isTransition: true },
        ...ffLeg.points.map((pt) => ({ ...pt, floor: 'First Floor', phase: 'green' })),
      ]
    : [
        ...ffLeg.points.map((pt) => ({ ...pt, floor: 'First Floor', phase: 'green' })),
        { ...t.ffMarker, key: t.ffNode, floor: 'First Floor', phase: 'red', isTransition: true },
        { ...t.gfMarker, key: t.gfNode, floor: 'Ground Floor', phase: 'red', isTransition: true },
        ...gfLeg.points.map((pt) => ({ ...pt, floor: 'Ground Floor', phase: 'yellow' })),
      ];

  const primaryPoints = isUpward ? gfLeg.points : ffLeg.points;
  const primaryPathKeys = isUpward ? gfLeg.pathKeys : ffLeg.pathKeys;

  return {
    mode: isUpward ? 'gf-to-ff' : 'ff-to-gf',
    direction: transition.direction,
    floors: [sFloor, dFloor],
    groundRoute: gfLeg,
    firstRoute: ffLeg,
    transition,
    points: primaryPoints,
    pathKeys: primaryPathKeys,
    distanceMeters,
    stepsCount,
    etaMinutes,
    simFrames,
  };
}

/**
 * Converts waypoints into a smooth SVG path using quadratic Bezier corner curves
 * wherever the route turns, preserving natural curved corridor transitions.
 */
export function buildCurvedRoutePath(rawPoints, radius = 12) {
  if (!Array.isArray(rawPoints) || rawPoints.length === 0) return { d: '', turns: [] };

  // Filter out near-duplicate consecutive coordinates
  const pts = [];
  for (const p of rawPoints) {
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) >= 2) {
      pts.push(p);
    }
  }
  if (pts.length === 1) {
    return { d: `M ${pts[0].x} ${pts[0].y}`, turns: [] };
  }

  let d = `M ${pts[0].x} ${pts[0].y}`;
  const turns = [];

  for (let i = 1; i < pts.length - 1; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const pNext = pts[i + 1];

    const dx1 = pCurr.x - pPrev.x;
    const dy1 = pCurr.y - pPrev.y;
    const dx2 = pNext.x - pCurr.x;
    const dy2 = pNext.y - pCurr.y;

    const len1 = Math.hypot(dx1, dy1);
    const len2 = Math.hypot(dx2, dy2);
    if (len1 < 1 || len2 < 1) continue;

    const ux1 = dx1 / len1;
    const uy1 = dy1 / len1;
    const ux2 = dx2 / len2;
    const uy2 = dy2 / len2;

    const dot = Math.max(-1, Math.min(1, ux1 * ux2 + uy1 * uy2));
    const angle = Math.acos(dot);

    if (angle > 0.22) {
      const r = Math.min(radius, len1 * 0.42, len2 * 0.42);
      const beforeX = (pCurr.x - ux1 * r).toFixed(1);
      const beforeY = (pCurr.y - uy1 * r).toFixed(1);
      const afterX = (pCurr.x + ux2 * r).toFixed(1);
      const afterY = (pCurr.y + uy2 * r).toFixed(1);
      d += ` L ${beforeX} ${beforeY} Q ${pCurr.x} ${pCurr.y} ${afterX} ${afterY}`;
      const cross = ux1 * uy2 - uy1 * ux2;
      turns.push({
        x: pCurr.x,
        y: pCurr.y,
        direction: cross > 0 ? 'right' : 'left',
        name: pCurr.name || 'Corridor Turn',
      });
    } else {
      d += ` L ${pCurr.x} ${pCurr.y}`;
    }
  }

  const last = pts[pts.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return { d, turns };
}

function cardinalHeading(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'East (Right side)' : 'West (Left side)';
  }
  return dy >= 0 ? 'South (towards Entrance)' : 'North (towards Library)';
}

function appendFloorLegDirections(directions, pathKeys, graphNodes, floorLabel, pathColor) {
  if (!pathKeys || pathKeys.length < 2) return;
  const legs = [];
  for (let i = 0; i < pathKeys.length - 1; i++) {
    const curKey = pathKeys[i];
    const nxtKey = pathKeys[i + 1];
    const curNode = graphNodes[curKey];
    const nxtNode = graphNodes[nxtKey];
    if (!curNode || !nxtNode) continue;

    const dx = nxtNode.x - curNode.x;
    const dy = nxtNode.y - curNode.y;
    const distPx = Math.hypot(dx, dy);
    const axis = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'E' : 'W') : (dy >= 0 ? 'S' : 'N');
    const prevLeg = legs[legs.length - 1];

    if (prevLeg && prevLeg.axis === axis) {
      prevLeg.distPx += distPx;
      prevLeg.toKey = nxtKey;
      prevLeg.toName = nxtNode.name;
      prevLeg.dx += dx;
      prevLeg.dy += dy;
    } else {
      legs.push({
        axis,
        dx,
        dy,
        distPx,
        fromKey: curKey,
        toKey: nxtKey,
        fromNode: curNode,
        toName: nxtNode.name,
      });
    }
  }

  legs.forEach((leg, idx) => {
    const legMeters = Math.max(4, Math.round(leg.distPx * 0.25));
    let turnPrefix = 'Walk straight';
    if (idx > 0) {
      const prev = legs[idx - 1];
      const l1 = Math.hypot(prev.dx, prev.dy) || 1;
      const l2 = Math.hypot(leg.dx, leg.dy) || 1;
      const cross = (prev.dx / l1) * (leg.dy / l2) - (prev.dy / l1) * (leg.dx / l2);
      if (cross > 0.25) turnPrefix = 'Turn Right at the corner and walk';
      else if (cross < -0.25) turnPrefix = 'Turn Left at the corner and walk';
    }

    if (leg.toKey.includes('stair') || leg.fromKey.includes('stair') || leg.toKey.includes('step')) {
      directions.push({
        icon: 'stairs',
        floor: floorLabel,
        text: `${turnPrefix} ${legMeters}m along ${floorLabel} corridor to ${leg.toName}.`,
        color: pathColor,
      });
    } else {
      directions.push({
        icon: 'walk',
        floor: floorLabel,
        text: `${turnPrefix} ${legMeters}m ${cardinalHeading(leg.dx, leg.dy)} to ${leg.toName}.`,
        color: pathColor,
      });
    }
  });
}

// Generate turn-by-turn directions merging straight corridor stretches across Ground & First Floor
export function generateTurnDirections(route, sourceLoc, destLoc) {
  if (!route) return [];
  const sFloor = sourceLoc?.floor || 'Ground Floor';
  const dFloor = destLoc?.floor || 'Ground Floor';
  const directions = [];

  directions.push({
    icon: 'start',
    floor: sFloor,
    text: `Start at ${sourceLoc ? sourceLoc.name : 'Starting Location'} (${sFloor}) and follow the ${sFloor === 'Ground Floor' ? 'Yellow' : 'Green'} dotted corridor.`,
    color: sFloor === 'Ground Floor' ? 'amber' : 'emerald',
  });

  if (route.transition) {
    const isUpward = route.direction === 'UP';
    const firstLeg = isUpward ? route.groundRoute : route.firstRoute;
    const secondLeg = isUpward ? route.firstRoute : route.groundRoute;
    const firstNodes = isUpward ? CORRIDOR_GRAPH_NODES : FIRST_FLOOR_GRAPH_NODES;
    const secondNodes = isUpward ? FIRST_FLOOR_GRAPH_NODES : CORRIDOR_GRAPH_NODES;

    appendFloorLegDirections(directions, firstLeg?.pathKeys, firstNodes, sFloor, isUpward ? 'amber' : 'emerald');

    directions.push({
      icon: 'stairs',
      floor: 'Transition',
      text: `${route.transition.instruction} via ${route.transition.name}.`,
      color: 'rose',
    });

    appendFloorLegDirections(directions, secondLeg?.pathKeys, secondNodes, dFloor, isUpward ? 'emerald' : 'amber');
  } else {
    const graphNodes = sFloor === 'Ground Floor' ? CORRIDOR_GRAPH_NODES : FIRST_FLOOR_GRAPH_NODES;
    appendFloorLegDirections(directions, route.pathKeys, graphNodes, sFloor, sFloor === 'Ground Floor' ? 'amber' : 'emerald');
  }

  directions.push({
    icon: 'destination',
    floor: dFloor,
    text: `You have reached your destination: ${destLoc ? destLoc.name : 'Destination'} (${dFloor}).`,
    color: dFloor === 'First Floor' ? 'emerald' : 'blue',
  });

  return directions;
}

// =========================================================================
// 4. MAIN COMPONENT: CAMPUS INDOOR NAVIGATION
// =========================================================================
export default function CampusNavigation({
  currentUser,
  onNavigate,
  onBack,
  initialDestination,
  initialQuery,
}) {
  const [sourceCode, setSourceCode] = useState('GF_ENTRANCE');
  const [destinationCode, setDestinationCode] = useState('GF_LIBRARY');
  const [activeRoute, setActiveRoute] = useState(null);
  const [routeError, setRouteError] = useState('');

  // Multi-floor View State ('Ground Floor' | 'First Floor' & single vs split both-floors)
  const [activeFloor, setActiveFloor] = useState('Ground Floor');
  const [splitFloorView, setSplitFloorView] = useState(false);
  const [directoryFloorFilter, setDirectoryFloorFilter] = useState('All');

  // Column-wise Search & Filter State
  const [sourceSearch, setSourceSearch] = useState('Entrance');
  const [destSearch, setDestSearch] = useState('Library Block');
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Viewport State (Zoom & Pan)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showBlueprintScan, setShowBlueprintScan] = useState(true);

  // Modal & Simulation State
  const [activePhotoLocation, setActivePhotoLocation] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStepIndex, setSimStepIndex] = useState(0);

  // Combined Ground + First Floor Locations State
  const [adminLocations, setAdminLocations] = useState(ALL_BLUEPRINT_LOCATIONS);
  const [showAdminEditModal, setShowAdminEditModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);

  const isMainAdmin = useMemo(() => {
    const u = currentUser || (() => {
      try {
        return JSON.parse(localStorage.getItem('campus360_user') || 'null');
      } catch {
        return null;
      }
    })();
    if (!u) return false;
    return u.role === 'admin' || u.role === 'main_admin' || u.role === 'campus_admin' || u.is_main_admin === true;
  }, [currentUser]);

  const containerRef = useRef(null);

  const locationMap = useMemo(() => {
    const map = {};
    for (const loc of adminLocations) {
      map[loc.node_code] = loc;
    }
    return map;
  }, [adminLocations]);

  useEffect(() => {
    window.scrollTo(0, 0);

    let resolvedDestCode = 'GF_LIBRARY';
    if (initialDestination || initialQuery) {
      const targetStr = String(initialDestination || initialQuery).toLowerCase();
      const match = adminLocations.find((loc) =>
        loc.id.toLowerCase() === targetStr ||
        loc.node_code.toLowerCase() === targetStr ||
        loc.name.toLowerCase().includes(targetStr) ||
        loc.room_number.toLowerCase() === targetStr
      );
      if (match) {
        resolvedDestCode = match.node_code;
        setDestinationCode(match.node_code);
        setDestSearch(match.name);
      }
    }

    handleCalculateRoute('GF_ENTRANCE', resolvedDestCode);
  }, [initialDestination, initialQuery]);

  const sourceLoc = locationMap[sourceCode] || null;
  const destLoc = locationMap[destinationCode] || null;

  const filterList = (query) => {
    if (!query) return adminLocations;
    const q = query.toLowerCase().trim();
    return adminLocations.filter((loc) =>
      loc.name.toLowerCase().includes(q) ||
      loc.room_number?.toLowerCase().includes(q) ||
      loc.floor?.toLowerCase().includes(q) ||
      loc.category.toLowerCase().includes(q) ||
      loc.description.toLowerCase().includes(q)
    );
  };

  const filteredSourceResults = useMemo(() => filterList(sourceSearch), [sourceSearch, adminLocations]);
  const filteredDestResults = useMemo(() => filterList(destSearch), [destSearch, adminLocations]);

  function handleCalculateRoute(sCode, dCode) {
    const s = locationMap[sCode || sourceCode];
    const d = locationMap[dCode || destinationCode];

    if (!s || !d) {
      setRouteError('Please select both a valid Source and Destination.');
      setActiveRoute(null);
      return;
    }

    const sFloor = s.floor || 'Ground Floor';
    const dFloor = d.floor || 'Ground Floor';

    if (s.node_code === d.node_code) {
      const nodesForFloor = sFloor === 'First Floor' ? FIRST_FLOOR_GRAPH_NODES : CORRIDOR_GRAPH_NODES;
      const pt = nodesForFloor[s.corridorNode];
      setRouteError('Source and Destination are the same location.');
      setActiveRoute({
        mode: sFloor === 'First Floor' ? 'same-first' : 'same-ground',
        floors: [sFloor],
        groundRoute: sFloor === 'Ground Floor' ? { pathKeys: [s.corridorNode], points: [{ ...pt, key: s.corridorNode }], distanceMeters: 0, stepsCount: 0, etaMinutes: '0.0' } : null,
        firstRoute: sFloor === 'First Floor' ? { pathKeys: [s.corridorNode], points: [{ ...pt, key: s.corridorNode }], distanceMeters: 0, stepsCount: 0, etaMinutes: '0.0' } : null,
        transition: null,
        pathKeys: [s.corridorNode],
        points: [{ ...pt, key: s.corridorNode }],
        distanceMeters: 0,
        stepsCount: 0,
        etaMinutes: '0.0',
        simFrames: [],
      });
      setActiveFloor(sFloor);
      setSplitFloorView(false);
      return;
    }

    setRouteError('');
    const route = findMultiFloorRoute(s, d);

    if (!route) {
      setRouteError('No accessible corridor route found between these locations.');
      setActiveRoute(null);
      return;
    }

    setActiveRoute(route);
    setActiveFloor(sFloor);
    // Keep view clean and automatically highlight relevant floor (with one-click Split/Next Floor toggle)
    setSplitFloorView(false);
    setIsSimulating(false);
    setSimStepIndex(0);
  }

  function handleClearRoute() {
    setActiveRoute(null);
    setRouteError('');
    setIsSimulating(false);
  }

  function handleResetMap() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsSimulating(false);
  }

  function handleSwapLocations() {
    const tempCode = sourceCode;
    const tempSearch = sourceSearch;
    setSourceCode(destinationCode);
    setSourceSearch(destSearch);
    setDestinationCode(tempCode);
    setDestSearch(tempSearch);
    handleCalculateRoute(destinationCode, tempCode);
  }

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

  const directions = useMemo(() => {
    if (!activeRoute) return [];
    return generateTurnDirections(activeRoute, sourceLoc, destLoc);
  }, [activeRoute, sourceLoc, destLoc]);

  const simFrames = useMemo(() => activeRoute?.simFrames || activeRoute?.points || [], [activeRoute]);

  useEffect(() => {
    let timer = null;
    if (isSimulating && simFrames.length > 0) {
      timer = setInterval(() => {
        setSimStepIndex((prev) => {
          if (prev >= simFrames.length - 1) {
            setIsSimulating(false);
            return prev;
          }
          const nextIdx = prev + 1;
          const nextFrame = simFrames[nextIdx];
          if (nextFrame?.floor && !splitFloorView) {
            setActiveFloor(nextFrame.floor);
          }
          return nextIdx;
        });
      }, 650);
    }
    return () => clearInterval(timer);
  }, [isSimulating, simFrames, splitFloorView]);

  const groundCurvedRoute = useMemo(() => {
    const pts = activeRoute?.groundRoute?.points;
    if (!pts || pts.length === 0) return { d: '', turns: [] };
    return buildCurvedRoutePath(pts, 0);
  }, [activeRoute]);

  const firstCurvedRoute = useMemo(() => {
    const pts = activeRoute?.firstRoute?.points;
    if (!pts || pts.length === 0) return { d: '', turns: [] };
    return buildCurvedRoutePath(pts, 0);
  }, [activeRoute]);

  const curvedRoute = activeFloor === 'First Floor' ? firstCurvedRoute : groundCurvedRoute;
  const totalTurns = groundCurvedRoute.turns.length + firstCurvedRoute.turns.length;

  const handleAdminSave = (e) => {
    e.preventDefault();
    if (!editingLocation) return;
    setAdminLocations((prev) =>
      prev.map((item) => (item.id === editingLocation.id ? editingLocation : item))
    );
    setShowAdminEditModal(false);
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-indigo-950/80 bg-[#0d132a]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-800/60 bg-[#16204c] px-3 py-1.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-700 hover:text-white cursor-pointer"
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
                  College Indoor Navigation (Dijkstra Shortest Path)
                </h1>
                <p className="text-[10px] text-indigo-300/70">
                  Government Engineering College, Mosalehosahalli • Calibrated Architectural Blueprint
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onNavigate && (
              <div className="flex items-center rounded-xl border border-indigo-800/70 bg-[#080e24] p-1">
                <span className="flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs font-bold text-cyan-200 border border-cyan-400/40">
                  <Compass className="h-3.5 w-3.5" />
                  Indoor Map
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-300 hover:bg-amber-500/20 hover:text-amber-200 transition cursor-pointer"
                  title="Open Exam Management & Hall Seating (Campus Navigation Sub-Feature)"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-amber-400" />
                  Exam Management
                </button>
              </div>
            )}
            {isMainAdmin && (
              <span className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Main Admin Edit Access
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowBlueprintScan((prev) => !prev)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                showBlueprintScan
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-indigo-800/60 bg-[#16204c] text-indigo-200 hover:bg-indigo-700/60'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {showBlueprintScan ? 'Blueprint Scan Mode (Active)' : 'Switch to Blueprint Scan'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-3 sm:p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* ================================================================= */}
          {/* LEFT COLUMN (COL 4): COLUMN-WISE SOURCE/DEST SEARCH + DIRECTIONS  */}
          {/* ================================================================= */}
          <div className="space-y-4 lg:col-span-4">
            {/* COLUMN-WISE SEARCH & ROUTING PANEL */}
            <section className="rounded-2xl border border-indigo-900/80 bg-[#0e1633] p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-indigo-900/60 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Compass className="h-4 w-4" />
                  Route Planner (Dijkstra)
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  {adminLocations.length} Blueprint Places
                </span>
              </div>

              {/* 1. SOURCE INPUT (Column Item 1) */}
              <div className="relative">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Source Location (Start)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={sourceSearch}
                    onChange={(e) => {
                      setSourceSearch(e.target.value);
                      setShowSourceDropdown(true);
                    }}
                    onFocus={() => {
                      setShowSourceDropdown(true);
                      setShowDestDropdown(false);
                    }}
                    placeholder="Search source room, lab, entrance..."
                    className="w-full rounded-xl border border-emerald-500/40 bg-[#162248] px-3.5 py-2.5 pr-9 text-xs font-semibold text-white placeholder-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                  />
                  <Search className="absolute right-3 top-2.5 h-4 w-4 text-emerald-400/70" />
                </div>

                {showSourceDropdown && (
                  <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-indigo-800 bg-[#121c3d] p-1 shadow-2xl">
                    {filteredSourceResults.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => {
                          setSourceCode(loc.node_code);
                          setSourceSearch(loc.name);
                          setShowSourceDropdown(false);
                          handleCalculateRoute(loc.node_code, destinationCode);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-emerald-500/20 transition cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-white">{loc.name}</span>
                          <span className="ml-2 text-[10px] text-emerald-300">({loc.category})</span>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-black uppercase ${
                            loc.floor === 'First Floor'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {loc.floor === 'First Floor' ? '1st Floor' : 'Ground'}
                        </span>
                      </button>
                    ))}
                    {filteredSourceResults.length === 0 && (
                      <div className="p-3 text-center text-xs text-slate-400">No matching locations found</div>
                    )}
                  </div>
                )}
              </div>

              {/* 2. SWAP ROW (Column Item 2) */}
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleSwapLocations}
                  title="Swap Source and Destination"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-700/60 bg-[#1b2654] px-3 py-1.5 text-[11px] font-bold text-indigo-200 transition hover:border-amber-400 hover:bg-amber-400 hover:text-slate-950 cursor-pointer"
                >
                  <Repeat className="h-3.5 w-3.5 rotate-90" />
                  <span>Swap Source ↔ Destination</span>
                </button>
              </div>

              {/* 3. DESTINATION INPUT (Column Item 3) */}
              <div className="relative">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-blue-400">
                  <MapPin className="h-3.5 w-3.5 text-blue-400" />
                  Destination Location (Goal)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={destSearch}
                    onChange={(e) => {
                      setDestSearch(e.target.value);
                      setShowDestDropdown(true);
                    }}
                    onFocus={() => {
                      setShowDestDropdown(true);
                      setShowSourceDropdown(false);
                    }}
                    placeholder="Search destination (e.g. Library, 106, LAB 3)..."
                    className="w-full rounded-xl border border-blue-500/40 bg-[#162248] px-3.5 py-2.5 pr-9 text-xs font-semibold text-white placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                  />
                  <Search className="absolute right-3 top-2.5 h-4 w-4 text-blue-400/70" />
                </div>

                {showDestDropdown && (
                  <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-indigo-800 bg-[#121c3d] p-1 shadow-2xl">
                    {filteredDestResults.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => {
                          setDestinationCode(loc.node_code);
                          setDestSearch(loc.name);
                          setShowDestDropdown(false);
                          handleCalculateRoute(sourceCode, loc.node_code);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-500/20 transition cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-white">{loc.name}</span>
                          <span className="ml-2 text-[10px] text-blue-300">({loc.category})</span>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-black uppercase ${
                            loc.floor === 'First Floor'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {loc.floor === 'First Floor' ? '1st Floor' : 'Ground'}
                        </span>
                      </button>
                    ))}
                    {filteredDestResults.length === 0 && (
                      <div className="p-3 text-center text-xs text-slate-400">No matching locations found</div>
                    )}
                  </div>
                )}
              </div>

              {/* 4. ACTION BUTTONS (Column Item 4) */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowSourceDropdown(false);
                    setShowDestDropdown(false);
                    handleCalculateRoute(sourceCode, destinationCode);
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 active:scale-95 transition cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  FIND SHORTEST ROUTE
                </button>
                <button
                  type="button"
                  onClick={handleClearRoute}
                  title="Clear Current Route"
                  className="rounded-xl border border-indigo-700/60 bg-[#162248] px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 transition cursor-pointer"
                >
                  CLEAR
                </button>
                <button
                  type="button"
                  onClick={handleResetMap}
                  title="Reset Map View"
                  className="rounded-xl border border-indigo-700/60 bg-[#162248] px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-indigo-600 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* 5. QUICK PRESETS (Column Item 5) */}
              <div className="border-t border-indigo-900/60 pt-2.5">
                <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-indigo-300/80">
                  Quick Route Presets (Single &amp; Multi-Floor)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePresetTest('GF_ENTRANCE', 'GF_LIBRARY')}
                    className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-2 py-1.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition cursor-pointer truncate"
                    title="Ground Floor → Ground Floor (Yellow Route)"
                  >
                    Entrance → Library (GF)
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetTest('FF_EEE_LAB_1', 'FF_PHYSICS_LAB')}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-2 py-1.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition cursor-pointer truncate"
                    title="First Floor → First Floor (Green Route)"
                  >
                    EEE LAB 1 → Physics Lab
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetTest('GF_LAB_1', 'FF_EEE_LAB_1')}
                    className="rounded-lg border border-rose-500/50 bg-gradient-to-r from-amber-500/15 via-rose-500/15 to-emerald-500/15 px-2 py-1.5 text-[10px] font-bold text-white hover:brightness-125 transition cursor-pointer truncate"
                    title="Ground Floor → First Floor (Yellow → Red → Green)"
                  >
                    LAB 1 → EEE LAB 1 ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetTest('FF_EEE_LAB_1', 'GF_LAB_1')}
                    className="rounded-lg border border-cyan-500/50 bg-gradient-to-r from-emerald-500/15 via-rose-500/15 to-amber-500/15 px-2 py-1.5 text-[10px] font-bold text-white hover:brightness-125 transition cursor-pointer truncate"
                    title="First Floor → Ground Floor (Green → Red → Yellow)"
                  >
                    EEE LAB 1 → LAB 1 ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetTest('GF_ENTRANCE', 'FF_AIDS_LAB')}
                    className="rounded-lg border border-indigo-600/40 bg-indigo-950/40 px-2 py-1.5 text-[10px] font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white transition cursor-pointer truncate"
                  >
                    Entrance → AI &amp; DS Lab ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetTest('GF_ROOM_101', 'FF_ROOM_206')}
                    className="rounded-lg border border-purple-600/40 bg-purple-950/40 px-2 py-1.5 text-[10px] font-semibold text-purple-300 hover:bg-purple-600 hover:text-white transition cursor-pointer truncate"
                  >
                    Room 101 → Room 206 ↑
                  </button>
                </div>
              </div>

              {routeError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-center text-xs font-bold text-rose-300">
                  {routeError}
                </div>
              )}
            </section>

            {/* ROUTE SUMMARY & TURN-BY-TURN DIRECTIONS */}
            {activeRoute ? (
              <section className="rounded-2xl border border-indigo-900/80 bg-[#0e1633] p-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-indigo-900/60 pb-3">
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      {activeRoute.transition ? 'Multi-Floor Shortest Path' : `Shortest Dijkstra Path (${activeRoute.floors?.[0] || 'Ground Floor'})`}
                    </span>
                    <h2 className="text-sm font-black text-white truncate">
                      {sourceLoc?.name} → {destLoc?.name}
                    </h2>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {sourceLoc?.floor || 'Ground Floor'} → {destLoc?.floor || 'Ground Floor'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSimulating((s) => !s)}
                    className="shrink-0 flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300 transition cursor-pointer"
                  >
                    {isSimulating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isSimulating ? 'Pause' : 'Simulate'}
                  </button>
                </div>

                {activeRoute.transition && (
                  <div className="mt-3 rounded-xl border border-rose-500/50 bg-rose-500/10 p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black uppercase tracking-wide text-rose-300 flex items-center gap-1">
                        {activeRoute.direction === 'UP' ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                        {activeRoute.transition.instruction}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-slate-200">
                      Use <strong className="text-rose-300">{activeRoute.transition.name}</strong> ({activeRoute.transition.fromFloor} → {activeRoute.transition.toFloor}).
                    </p>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-indigo-900/60 bg-[#141e44] p-2">
                    <span className="block text-[10px] text-slate-400">Distance</span>
                    <span className="text-sm font-black text-white">{activeRoute.distanceMeters} m</span>
                  </div>
                  <div className="rounded-xl border border-indigo-900/60 bg-[#141e44] p-2">
                    <span className="block text-[10px] text-slate-400">Est. Walk</span>
                    <span className="text-sm font-black text-amber-400">~{activeRoute.etaMinutes} min</span>
                  </div>
                  <div className="rounded-xl border border-indigo-900/60 bg-[#141e44] p-2">
                    <span className="block text-[10px] text-slate-400">Turns</span>
                    <span className="text-sm font-black text-emerald-400">{totalTurns}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                    Turn-by-Turn Corridor Directions
                  </h3>
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {directions.map((step, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          if (step.floor === 'Ground Floor' || step.floor === 'First Floor') {
                            setActiveFloor(step.floor);
                          }
                        }}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          step.floor === 'Ground Floor' || step.floor === 'First Floor' ? 'cursor-pointer hover:brightness-110' : ''
                        } ${
                          step.color === 'emerald'
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                            : step.color === 'blue'
                            ? 'border-blue-500/40 bg-blue-500/10 text-blue-200'
                            : step.color === 'rose'
                            ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                            : step.color === 'amber'
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                            : 'border-indigo-900/60 bg-[#141e44] text-slate-200'
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900/80 text-[10px] font-black">
                          {idx + 1}
                        </span>
                        <div className="flex-1">
                          {step.floor && (
                            <span className="mb-0.5 block text-[9px] font-black uppercase tracking-wider opacity-80">
                              {step.floor}
                            </span>
                          )}
                          <p className="text-[11px] leading-relaxed">{step.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ) : (
              <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-800/80 bg-[#0e1633]/60 p-6 text-center">
                <Navigation className="mb-2 h-8 w-8 text-indigo-400/60" />
                <h3 className="text-sm font-bold text-white">Ready for Navigation</h3>
                <p className="mt-1 text-xs text-indigo-200/70">
                  Select Source and Destination above, then click <strong>FIND SHORTEST ROUTE</strong>.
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

              <div className="mt-2.5 flex flex-wrap gap-1">
                {['All', 'Ground Floor', 'First Floor'].map((flr) => (
                  <button
                    key={flr}
                    type="button"
                    onClick={() => setDirectoryFloorFilter(flr)}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                      directoryFloorFilter === flr
                        ? flr === 'First Floor'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-cyan-400 text-slate-950'
                        : 'bg-[#141e44] text-slate-300 hover:text-white'
                    }`}
                  >
                    {flr === 'All' ? 'All Floors' : flr}
                  </button>
                ))}
              </div>

              <div className="mt-1.5 flex flex-wrap gap-1">
                {['All', 'Classroom', 'Laboratory', 'Office', 'Staircase', 'Sports Ground'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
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
                  .filter((l) => (directoryFloorFilter === 'All' || l.floor === directoryFloorFilter))
                  .filter((l) => categoryFilter === 'All' || l.category === categoryFilter)
                  .map((loc) => (
                    <div
                      key={loc.id}
                      className="flex items-center justify-between rounded-xl border border-indigo-950 bg-[#121c3d] p-2 hover:border-indigo-700 transition"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="block truncate text-xs font-bold text-white">{loc.name}</span>
                          <span
                            className={`shrink-0 rounded px-1 py-0.5 text-[8px] font-black uppercase ${
                              loc.floor === 'First Floor'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {loc.floor === 'First Floor' ? '1F' : 'GF'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">{loc.category} • {loc.room_number}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActivePhotoLocation(loc)}
                          title="View Details & Photo"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-900/40 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 transition cursor-pointer"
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
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-900/40 text-blue-300 hover:bg-blue-400 hover:text-slate-950 transition cursor-pointer"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>

          {/* ================================================================= */}
          {/* RIGHT COLUMN (COL 8): MULTI-FLOOR CALIBRATED BLUEPRINT VIEWPORT   */}
          {/* ================================================================= */}
          <div className="lg:col-span-8 space-y-3">
            {/* FLOOR INDICATOR BAR & TRANSITION BANNER */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-900/80 bg-[#0e1633] px-3.5 py-2.5 shadow-lg">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-indigo-300 mr-1">
                  <Layers className="h-3.5 w-3.5 text-cyan-400" />
                  Floor Blueprint:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSplitFloorView(false);
                    setActiveFloor('Ground Floor');
                  }}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                    !splitFloorView && activeFloor === 'Ground Floor'
                      ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'border-amber-500/30 bg-[#141e44] text-amber-300 hover:bg-amber-500/20'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 ring-1 ring-slate-900"></span>
                  Ground Floor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSplitFloorView(false);
                    setActiveFloor('First Floor');
                  }}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                    !splitFloorView && activeFloor === 'First Floor'
                      ? 'border-emerald-400 bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'border-emerald-500/30 bg-[#141e44] text-emerald-300 hover:bg-emerald-500/20'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-1 ring-slate-900"></span>
                  First Floor
                </button>
                <button
                  type="button"
                  onClick={() => setSplitFloorView((s) => !s)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                    splitFloorView
                      ? 'border-cyan-400 bg-cyan-400 text-slate-950 shadow-md'
                      : 'border-indigo-700/60 bg-[#141e44] text-cyan-300 hover:bg-cyan-500/20'
                  }`}
                  title="Show Ground Floor and First Floor blueprints side-by-side"
                >
                  Both Floors
                </button>
              </div>

              {activeRoute?.transition && (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-lg border border-rose-500/50 bg-rose-500/20 px-2 py-1 font-black text-rose-200 animate-pulse">
                    🔴 {activeRoute.transition.shortInstruction}
                  </span>
                  <span className="rounded-lg border border-indigo-700/60 bg-[#141e44] px-2 py-1 font-bold text-slate-200">
                    Stairs: <strong className="text-rose-300">{activeRoute.transition.name}</strong> ({activeRoute.direction})
                  </span>
                  {!splitFloorView && (
                    <button
                      type="button"
                      onClick={() => setActiveFloor(activeFloor === 'Ground Floor' ? 'First Floor' : 'Ground Floor')}
                      className="rounded-lg bg-cyan-400 px-2.5 py-1 text-[11px] font-black text-slate-950 hover:bg-cyan-300 transition cursor-pointer"
                    >
                      Switch to {activeFloor === 'Ground Floor' ? 'First Floor (🟢)' : 'Ground Floor (🟡)'} →
                    </button>
                  )}
                </div>
              )}
            </div>

            <div
              className={`relative overflow-hidden rounded-2xl border border-indigo-900/90 shadow-2xl transition-all ${
                showBlueprintScan ? 'bg-slate-100' : 'bg-[#060a1c]'
              } ${isFullscreen ? 'fixed inset-3 z-50' : 'h-[720px] sm:h-[860px]'}`}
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
                  onClick={() => setZoom((z) => Math.min(z + 0.2, 3))}
                  title="Zoom In"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-amber-400 hover:text-slate-950 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(z - 0.2, 0.6))}
                  title="Zoom Out"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-amber-400 hover:text-slate-950 transition cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetMap}
                  title="Reset View"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-indigo-600 transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  title="Toggle Fullscreen"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#162248] text-white hover:bg-indigo-600 transition cursor-pointer"
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
              </div>

              {/* Floating Multi-Floor Legend (Top Left) */}
              <div className="interactive-control absolute left-3 top-3 z-20 rounded-xl border border-indigo-800/80 bg-[#0c1433]/92 p-2.5 shadow-xl backdrop-blur-md">
                <span className="block text-[10px] font-black uppercase tracking-wider text-indigo-300">
                  Navigation Legend
                </span>
                <div className="mt-1.5 flex flex-col gap-1 text-[11px] font-bold">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-5 rounded bg-yellow-400 shadow-sm shadow-yellow-400"></span>
                    <span className="text-yellow-300">Ground Floor Route</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-rose-500 bg-rose-500/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                    </span>
                    <span className="text-rose-400">Stairs (Floor Transition)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-5 rounded bg-emerald-500 shadow-sm shadow-emerald-400"></span>
                    <span className="text-emerald-300">First Floor Route &amp; Dest</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-blue-400" />
                    <span className="text-blue-300">Start / Ground Dest</span>
                  </div>
                </div>
              </div>

              {/* Bottom Hint Bar */}
              <div className="absolute bottom-2 left-3 z-20 rounded-lg bg-[#0c1433]/85 px-2.5 py-1 text-[10px] text-slate-200 backdrop-blur-sm">
                <span>Click any room on the blueprint to inspect photo or set Source / Destination • Drag to Pan • Scroll to Zoom</span>
              </div>

              {/* FLOOR BLUEPRINT CANVAS (Single Active Floor OR Both Floors Side-by-Side) */}
              <div className={`h-full w-full ${splitFloorView ? 'grid grid-cols-1 sm:grid-cols-2 gap-1 bg-[#080e24]' : ''}`}>
                {(splitFloorView ? ['Ground Floor', 'First Floor'] : [activeFloor]).map((floorName) => {
                  const isGroundFloor = floorName === 'Ground Floor';
                  const floorSlug = isGroundFloor ? 'gf' : 'ff';
                  const floorImage = isGroundFloor ? '/images/navigation/ground%20floor.jpeg' : '/images/navigation/1st%20floor.jpeg';
                  const floorNodes = isGroundFloor ? CORRIDOR_GRAPH_NODES : FIRST_FLOOR_GRAPH_NODES;
                  const floorEdges = isGroundFloor ? CORRIDOR_EDGES : FIRST_FLOOR_EDGES;
                  const floorLocs = adminLocations.filter((l) => (l.floor || 'Ground Floor') === floorName);
                  const floorCurve = isGroundFloor ? groundCurvedRoute : firstCurvedRoute;
                  const pathStroke = isGroundFloor ? '#facc15' : '#22c55e';
                  const pathUnderStroke = isGroundFloor ? (showBlueprintScan ? '#0f172a' : '#ca8a04') : (showBlueprintScan ? '#052e16' : '#14532d');
                  const pathFilter = isGroundFloor ? 'url(#routeGlow)' : 'url(#greenGlow)';
                  const dashColor = isGroundFloor ? '#ffffff' : '#dcfce7';
                  const activeSimFrame = isSimulating && simFrames[simStepIndex]?.floor === floorName ? simFrames[simStepIndex] : null;
                  const activeTransition = activeRoute?.transition || null;
                  const activeStairCode = activeTransition ? (isGroundFloor ? activeTransition.gfStairCode : activeTransition.ffStairCode) : null;
                  const activeStairPt = activeTransition ? (isGroundFloor ? activeTransition.gfMarker : activeTransition.ffMarker) : null;

                  return (
                    <div key={floorName} className="relative h-full w-full overflow-hidden">
                      <div className={`pointer-events-none absolute right-14 top-3 z-20 rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-md backdrop-blur-sm ${
                        isGroundFloor
                          ? 'border-amber-400/60 bg-slate-950/85 text-amber-300'
                          : 'border-emerald-400/60 bg-slate-950/85 text-emerald-300'
                      }`}>
                        {floorName} {isGroundFloor ? '• Yellow Path' : '• Green Path'}
                      </div>

                      <svg
                        viewBox="0 0 577 1024"
                        className="h-full w-full cursor-grab active:cursor-grabbing select-none"
                        style={{
                          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                          transformOrigin: 'center center',
                          transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                        }}
                        onWheel={(e) => {
                          e.preventDefault();
                          const delta = e.deltaY < 0 ? 0.1 : -0.1;
                          setZoom((z) => Math.max(0.6, Math.min(3.0, z + delta)));
                        }}
                      >
                        <defs>
                          <pattern id={`cadGrid-${floorSlug}`} width="20" height="20" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#10204d" strokeWidth="0.5" />
                          </pattern>
                          <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#f59e0b" floodOpacity="0.9" />
                          </filter>
                          <filter id="greenGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#22c55e" floodOpacity="0.95" />
                          </filter>
                          <filter id="blueGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#2563eb" floodOpacity="0.95" />
                          </filter>
                          <filter id="redGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#ef4444" floodOpacity="0.95" />
                          </filter>
                        </defs>

                        {showBlueprintScan ? (
                          <>
                            <rect width="577" height="1024" fill="#ffffff" />
                            <image
                              href={floorImage}
                              x="0"
                              y="0"
                              width="577"
                              height="1024"
                              preserveAspectRatio="none"
                            />
                          </>
                        ) : (
                          <>
                            <rect width="577" height="1024" fill="#080e24" />
                            <rect width="577" height="1024" fill={`url(#cadGrid-${floorSlug})`} />

                            {/* Outer Double Perimeter Frame matching uploaded blueprint */}
                            <rect x="10" y="59" width="555" height="875" fill="none" stroke="#1d4ed8" strokeWidth="3.5" />
                            {isGroundFloor ? (
                              <>
                                <line x1="23" y1="69" x2="23" y2="888" stroke="#2563eb" strokeWidth="2.5" />
                                <line x1="564" y1="69" x2="564" y2="888" stroke="#2563eb" strokeWidth="2.5" />
                                <line x1="23" y1="888" x2="273" y2="888" stroke="#2563eb" strokeWidth="2.5" />
                                <line x1="309" y1="888" x2="564" y2="888" stroke="#2563eb" strokeWidth="2.5" />
                              </>
                            ) : (
                              <rect x="44" y="55" width="444" height="842" fill="none" stroke="#2563eb" strokeWidth="2.5" />
                            )}

                            {/* Dashed Corridor Centerlines matching all turns & dead-ends */}
                            {floorEdges.map(([u, v], idx) => {
                              const a = floorNodes[u];
                              const b = floorNodes[v];
                              if (!a || !b) return null;
                              return (
                                <line
                                  key={`edge-${floorSlug}-${idx}`}
                                  x1={a.x}
                                  y1={a.y}
                                  x2={b.x}
                                  y2={b.y}
                                  stroke={isGroundFloor ? '#38bdf8' : '#34d399'}
                                  strokeWidth="1.6"
                                  strokeDasharray="5 5"
                                  opacity="0.65"
                                />
                              );
                            })}

                            {isGroundFloor && (
                              <>
                                <text x="235" y="170" textAnchor="middle" fill="#60a5fa" fontSize="9" fontWeight="700" letterSpacing="1.5">
                                  — Corridor —
                                </text>
                                <text x="291" y="914" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800" letterSpacing="1">
                                  Entrance
                                </text>
                              </>
                            )}
                          </>
                        )}

                        {/* ========================================================= */}
                        {/* 2. INTERACTIVE ROOM BOUNDARIES, BORDERS & HIT ZONES       */}
                        {/* ========================================================= */}
                        {floorLocs.map((loc) => {
                          const isSource = sourceCode === loc.node_code;
                          const isDest = destinationCode === loc.node_code;
                          const isStairs = loc.isStaircase;
                          const isRequiredTransitionStair = Boolean(activeTransition && activeStairCode === loc.node_code);

                          let wallFill = showBlueprintScan ? 'transparent' : '#0f1738';
                          let wallStroke = showBlueprintScan ? 'transparent' : '#2563eb';
                          if (!showBlueprintScan) {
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
                          }

                          const highlightFill = isRequiredTransitionStair
                            ? 'rgba(239, 68, 68, 0.25)'
                            : isSource
                              ? (showBlueprintScan ? 'rgba(34, 197, 94, 0.22)' : '#064e3b')
                              : isDest
                                ? (isGroundFloor
                                    ? (showBlueprintScan ? 'rgba(37, 99, 235, 0.22)' : '#1e3a8a')
                                    : (showBlueprintScan ? 'rgba(34, 197, 94, 0.28)' : '#14532d'))
                                : wallFill;

                          const highlightStroke = isRequiredTransitionStair
                            ? '#ef4444'
                            : isSource
                              ? '#16a34a'
                              : isDest
                                ? (isGroundFloor ? '#2563eb' : '#22c55e')
                                : wallStroke;

                          return (
                            <g
                              key={loc.id}
                              className="cursor-pointer transition-all duration-150"
                              onClick={() => setActivePhotoLocation(loc)}
                            >
                              <rect
                                x={loc.rx}
                                y={loc.ry}
                                width={loc.width}
                                height={loc.height}
                                rx="2"
                                fill={highlightFill}
                                stroke={highlightStroke}
                                strokeWidth={isSource || isDest || isRequiredTransitionStair ? '3' : (showBlueprintScan ? '1' : '2')}
                                className={showBlueprintScan ? 'hover:fill-cyan-500/15 hover:stroke-cyan-500/60' : 'hover:brightness-125'}
                              />

                              {!showBlueprintScan && isStairs && (
                                <g opacity="0.65">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <line
                                      key={i}
                                      x1={loc.rx + 4}
                                      y1={loc.ry + 4 + i * (loc.height / 6)}
                                      x2={loc.rx + loc.width - 4}
                                      y2={loc.ry + 4 + i * (loc.height / 6)}
                                      stroke="#ef4444"
                                      strokeWidth="1.2"
                                    />
                                  ))}
                                </g>
                              )}

                              {isStairs && (loc.stairMarkers || [{ x: loc.x, y: loc.y }]).map((pt, mIdx) => {
                                const isActiveMarker = isRequiredTransitionStair && (!activeStairPt || (Math.abs(pt.x - activeStairPt.x) < 2 && Math.abs(pt.y - activeStairPt.y) < 2));
                                const markerOpacity = activeTransition && !isActiveMarker ? '0.28' : '1';
                                return (
                                  <g key={`stair-marker-${floorSlug}-${mIdx}`} transform={`translate(${pt.x}, ${pt.y})`} opacity={markerOpacity}>
                                    {isActiveMarker && (
                                      <circle r="15" fill="none" stroke="#ef4444" strokeWidth="2.5" className="animate-ping" />
                                    )}
                                    <circle
                                      r={isActiveMarker ? '9.5' : '7.5'}
                                      fill={isActiveMarker ? '#dc2626' : '#7f1d1d'}
                                      stroke="#ef4444"
                                      strokeWidth="2"
                                      filter={isActiveMarker ? 'url(#redGlow)' : undefined}
                                    />
                                    <circle r={isActiveMarker ? '4.2' : '3.5'} fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                                  </g>
                                );
                              })}

                              {!showBlueprintScan && !isStairs && (
                                <text
                                  x={loc.x}
                                  y={loc.y + 3}
                                  textAnchor="middle"
                                  fill="#ffffff"
                                  fontSize={loc.width < 68 ? '7.5' : '9.5'}
                                  fontWeight="700"
                                  pointerEvents="none"
                                >
                                  {loc.room_number || loc.name}
                                </text>
                              )}

                              {/* Door access point on corridor */}
                              <circle
                                cx={loc.door.x}
                                cy={loc.door.y}
                                r={isSource || isDest ? '3.5' : '2'}
                                fill={isSource ? '#16a34a' : isDest ? (isGroundFloor ? '#2563eb' : '#22c55e') : (showBlueprintScan ? '#0284c7' : '#38bdf8')}
                                opacity={isSource || isDest ? '1' : '0.45'}
                              />
                            </g>
                          );
                        })}

                        {/* ========================================================= */}
                        {/* 3. DIJKSTRA CURVED SHORTEST PATH (YELLOW GF / GREEN FF)   */}
                        {/* ========================================================= */}
                        {activeRoute && floorCurve.d && (
                          <g>
                            <path
                              d={floorCurve.d}
                              fill="none"
                              stroke={pathUnderStroke}
                              strokeWidth="6.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity={showBlueprintScan ? '0.6' : '0.55'}
                            />

                            <path
                              d={floorCurve.d}
                              fill="none"
                              stroke={pathStroke}
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              filter={pathFilter}
                            />

                            <path
                              d={floorCurve.d}
                              fill="none"
                              stroke={dashColor}
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeDasharray="6 8"
                              className="animate-pulse"
                            />

                            {floorCurve.turns.map((t, idx) => (
                              <circle
                                key={`turn-${floorSlug}-${idx}`}
                                cx={t.x}
                                cy={t.y}
                                r="3.5"
                                fill={pathStroke}
                                stroke="#0f172a"
                                strokeWidth="1.5"
                              />
                            ))}
                          </g>
                        )}

                        {/* REQUIRED STAIRCASE TRANSITION CALLOUT (BRIGHT RED) */}
                        {activeTransition && activeStairPt && (
                          <g transform={`translate(${activeStairPt.x}, ${activeStairPt.y - 17})`} filter="url(#redGlow)">
                            <rect
                              x="-52"
                              y="-12"
                              width="104"
                              height="16"
                              rx="4"
                              fill="#991b1b"
                              stroke="#f87171"
                              strokeWidth="1.5"
                            />
                            <text y="-1.5" textAnchor="middle" fill="#ffffff" fontSize="7.5" fontWeight="900">
                              {activeTransition.fromFloor === floorName
                                ? (activeTransition.direction === 'UP' ? 'GO UPSTAIRS ↑' : 'GO DOWNSTAIRS ↓')
                                : (activeTransition.direction === 'UP' ? '1ST FLOOR STAIRS ↑' : 'GROUND STAIRS ↓')}
                            </text>
                          </g>
                        )}

                        {/* SIMULATION WALKER ICON */}
                        {activeSimFrame && (
                          <g transform={`translate(${activeSimFrame.x}, ${activeSimFrame.y})`}>
                            <circle
                              r="11"
                              fill={
                                activeSimFrame.phase === 'red'
                                  ? '#ef4444'
                                  : activeSimFrame.phase === 'green'
                                    ? '#22c55e'
                                    : '#facc15'
                              }
                              stroke="#0f172a"
                              strokeWidth="2.5"
                            />
                            <circle r="4" fill="#0f172a" />
                          </g>
                        )}

                        {/* SOURCE MARKER */}
                        {sourceLoc && (sourceLoc.floor || 'Ground Floor') === floorName && (
                          <g transform={`translate(${sourceLoc.x}, ${sourceLoc.y})`} filter="url(#greenGlow)">
                            <circle r="15" fill="none" stroke="#22c55e" strokeWidth="2.5" className="animate-ping" opacity="0.75" />
                            <circle r="10.5" fill="#15803d" stroke="#ffffff" strokeWidth="2.5" />
                            <circle r="4" fill="#ffffff" />
                            <rect x="-20" y="13" width="40" height="13" rx="4" fill="#064e3b" stroke="#22c55e" strokeWidth="1" />
                            <text y="22.5" textAnchor="middle" fill="#bbf7d0" fontSize="8" fontWeight="800">
                              START
                            </text>
                          </g>
                        )}

                        {/* DESTINATION MARKER (GREEN ON FIRST FLOOR, BLUE ON GROUND) */}
                        {destLoc && (destLoc.floor || 'Ground Floor') === floorName && (
                          <g transform={`translate(${destLoc.x}, ${destLoc.y - 10})`} filter={isGroundFloor ? 'url(#blueGlow)' : 'url(#greenGlow)'}>
                            <path
                              d="M 0 12 C -6 4, -8 0, -8 -6 A 8 8 0 0 1 8 -6 C 8 0, 6 4, 0 12 Z"
                              fill={isGroundFloor ? '#2563eb' : '#16a34a'}
                              stroke="#ffffff"
                              strokeWidth="2.5"
                            />
                            <circle cx="0" cy="-6" r="3" fill="#ffffff" />
                            <rect
                              x="-18"
                              y="14"
                              width="36"
                              height="13"
                              rx="4"
                              fill={isGroundFloor ? '#1e3a8a' : '#064e3b'}
                              stroke={isGroundFloor ? '#60a5fa' : '#4ade80'}
                              strokeWidth="1"
                            />
                            <text y="23.5" textAnchor="middle" fill={isGroundFloor ? '#dbeafe' : '#dcfce7'} fontSize="8" fontWeight="800">
                              END
                            </text>
                          </g>
                        )}
                      </svg>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* =================================================================== */}
      {/* LOCATION PHOTOGRAPH & DETAILS MODAL POPUP                           */}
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
            <button
              onClick={() => setActivePhotoLocation(null)}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 text-white hover:bg-rose-600 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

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

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-900/60 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSourceCode(activePhotoLocation.node_code);
                    setSourceSearch(activePhotoLocation.name);
                    setActivePhotoLocation(null);
                    handleCalculateRoute(activePhotoLocation.node_code, destinationCode);
                  }}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-white transition cursor-pointer"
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
                  className="rounded-xl border border-blue-500/40 bg-blue-500/10 px-3 py-2 text-xs font-bold text-blue-300 hover:bg-blue-500 hover:text-white transition cursor-pointer"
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
                  className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition cursor-pointer"
                >
                  Edit / Upload Photo
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MAIN ADMIN EDIT MODAL                                               */}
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
              <h3 className="text-base font-black text-white">Main Admin: Edit Location Details</h3>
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
