import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Compass,
  Expand,
  Footprints,
  Layers,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  X,
  Edit3,
  Sliders,
  Upload,
  ShieldCheck,
  Eye,
  ArrowUpRight,
  Info,
  Maximize2,
  ChevronRight,
  ArrowRight,
  Play,
  Pause
} from 'lucide-react';

// =========================================================================
// BLUEPRINT NODES: Hand-Drawn Blueprint Reconstruction with Real Photos
// =========================================================================
export const INITIAL_BLUEPRINT_NODES = [
  {
    id: 1,
    node_code: 'GF_LIBRARY',
    name: "Library Block",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Library',
    description: "Central Library Block, study hall and book collection",
    x: 90,
    y: 102,
    width: 110,
    height: 95,
    icon: 'library',
    
    photo: '/static/images/placeholder_library.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 2,
    node_code: 'GF_BANANA_L',
    name: "Banana Ground (West)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-West courtyard",
    x: 230,
    y: 102,
    width: 140,
    height: 95,
    icon: 'leaf',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 3,
    node_code: 'GF_BANANA_R',
    name: "Banana Ground (East)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-East courtyard",
    x: 400,
    y: 102,
    width: 140,
    height: 95,
    icon: 'leaf',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 4,
    node_code: 'GF_ROOM_108',
    name: "108",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 108, North East Wing",
    x: 535,
    y: 78,
    width: 90,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 5,
    node_code: 'GF_ROOM_106',
    name: "106",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 106, Top Corridor East",
    x: 535,
    y: 126,
    width: 90,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 6,
    node_code: 'GF_ROOM_109',
    name: "109",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 109, Far North East Corner",
    x: 635,
    y: 78,
    width: 70,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 7,
    node_code: 'GF_ROOM_107',
    name: "107",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 107, North East Corner",
    x: 635,
    y: 126,
    width: 70,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 8,
    node_code: 'GF_CAED_LAB',
    name: "CAED Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Aided Engineering Drawing (CAED) Laboratory",
    x: 75,
    y: 235,
    width: 80,
    height: 105,
    icon: 'lab',
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 9,
    node_code: 'GF_ROOM_103',
    name: "103",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 103, West Wing",
    x: 165,
    y: 235,
    width: 80,
    height: 105,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 10,
    node_code: 'GF_GROUND_UPPER_W',
    name: "Ground (West Courtyard)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Courtyard',
    description: "Open courtyard between Room 103 and central walkway",
    x: 275,
    y: 235,
    width: 120,
    height: 105,
    icon: 'sun',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 11,
    node_code: 'GF_GROUND_UPPER_E',
    name: "Ground (East Courtyard)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Courtyard',
    description: "Open courtyard between central walkway and Room 110",
    x: 435,
    y: 235,
    width: 120,
    height: 105,
    icon: 'sun',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 12,
    node_code: 'GF_ROOM_110',
    name: "110",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 110, East Wing",
    x: 550,
    y: 210,
    width: 70,
    height: 50,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 13,
    node_code: 'GF_ROOM_104',
    name: "104",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 104, East Wing",
    x: 550,
    y: 260,
    width: 70,
    height: 50,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 14,
    node_code: 'GF_STAFF_EAST',
    name: "Staff Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Academic Faculty & Staff Chamber, East Wing",
    x: 635,
    y: 210,
    width: 70,
    height: 50,
    icon: 'staff',
    
    photo: '/images/navigation/cse_staff_room.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 15,
    node_code: 'GF_ROOM_105',
    name: "105",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 105, East Wing",
    x: 635,
    y: 260,
    width: 70,
    height: 50,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 16,
    node_code: 'GF_GIRLS_WASH',
    name: "Girls Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Girls Sanitation & Restroom facility with wash area",
    x: 205,
    y: 350,
    width: 85,
    height: 70,
    icon: 'restroom',
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 17,
    node_code: 'GF_CENTRAL_STAIRS',
    name: "Central Staircase Complex (Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Central double-flight grand staircase connecting Ground Floor to 1st Floor",
    x: 370,
    y: 350,
    width: 170,
    height: 70,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Central Corridor'
  },
  {
    id: 18,
    node_code: 'GF_BOYS_WASH',
    name: "Boys Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Boys Sanitation & Restroom facility with wash area",
    x: 535,
    y: 360,
    width: 75,
    height: 65,
    icon: 'restroom',
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 19,
    node_code: 'GF_PLACEMENT',
    name: "Placement Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Training and Placement Cell, Corporate Relations Office",
    x: 635,
    y: 365,
    width: 70,
    height: 75,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 20,
    node_code: 'GF_CHEM_ROOM',
    name: "Chemist-ry room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Engineering Chemistry Practical Laboratory & Instrumentation Room",
    x: 85,
    y: 390,
    width: 80,
    height: 75,
    icon: 'lab',
    
    photo: '/images/navigation/chemistry_lab.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 21,
    node_code: 'GF_ROOM_101',
    name: "101",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 101, West Wing (101- LECTURE HALL)",
    x: 85,
    y: 475,
    width: 80,
    height: 80,
    icon: 'room',
    
    photo: '/images/navigation/room_101.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 22,
    node_code: 'GF_CHEM_STAFF',
    name: "Chemistry Staff",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Chemistry Faculty and Laboratory Instructors Staff Room",
    x: 205,
    y: 435,
    width: 85,
    height: 48,
    icon: 'staff',
    
    photo: '/images/navigation/chemistry_staff.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 23,
    node_code: 'GF_ROOM_102',
    name: "102",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 102, West Wing (102- LECTURE HALL)",
    x: 205,
    y: 495,
    width: 85,
    height: 65,
    icon: 'room',
    
    photo: '/images/navigation/room_102.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 24,
    node_code: 'GF_GROUND_MID',
    name: "Ground",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Courtyard',
    description: "Central Quadrangle open lawn and assembly ground",
    x: 370,
    y: 475,
    width: 210,
    height: 110,
    icon: 'sun',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 25,
    node_code: 'GF_LAB_3',
    name: "LAB 3",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computing and Electronics Hardware Laboratory 3",
    x: 550,
    y: 475,
    width: 75,
    height: 110,
    icon: 'lab',
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 26,
    node_code: 'GF_SEMINAR',
    name: "Seminar Welfare",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Auditorium',
    description: "Main Campus Seminar Hall & Student Welfare Auditorium",
    x: 635,
    y: 485,
    width: 70,
    height: 135,
    icon: 'audi',
    
    photo: '/static/images/placeholder_audi.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 27,
    node_code: 'GF_STEPS_MID_W',
    name: "Stairs (West Corridor Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase on west hallway connecting to 1st Floor",
    x: 310,
    y: 550,
    width: 60,
    height: 26,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Central Corridor'
  },
  {
    id: 28,
    node_code: 'GF_STEPS_MID_E',
    name: "Stairs (East Corridor Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase on east hallway connecting to 1st Floor",
    x: 420,
    y: 575,
    width: 60,
    height: 26,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Central Corridor'
  },
  {
    id: 29,
    node_code: 'GF_LAB_2',
    name: "LAB 2",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Programming and Systems Laboratory 2",
    x: 85,
    y: 635,
    width: 80,
    height: 105,
    icon: 'lab',
    
    photo: '/images/navigation/computer_lab_2.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 30,
    node_code: 'GF_LAB_1',
    name: "LAB 1",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Hardware and Networking Laboratory 1",
    x: 85,
    y: 760,
    width: 80,
    height: 125,
    icon: 'lab',
    
    photo: '/images/navigation/computer_lab_1.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 31,
    node_code: 'GF_EC_HOD_W',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (West)",
    x: 205,
    y: 635,
    width: 85,
    height: 105,
    icon: 'office',
    
    photo: '/images/chamber.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 32,
    node_code: 'GF_STORE_ROOM',
    name: "Store Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Store Room',
    description: "Departmental Equipment and Lab Store Room",
    x: 205,
    y: 725,
    width: 85,
    height: 70,
    icon: 'store',
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 33,
    node_code: 'GF_KABADDI_GROUND',
    name: "Kabaddi Ground",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Official College Kabaddi Sports Court & Outdoor Quadrangle",
    x: 370,
    y: 675,
    width: 220,
    height: 165,
    icon: 'trophy',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 34,
    node_code: 'GF_EC_HOD_E',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (East)",
    x: 550,
    y: 615,
    width: 75,
    height: 65,
    icon: 'office',
    
    photo: '/images/chamber.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 35,
    node_code: 'GF_STUDENT_WELFARE',
    name: "Student Welfare Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Student Affairs, Scholarship & Welfare Directorate",
    x: 550,
    y: 675,
    width: 75,
    height: 50,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 36,
    node_code: 'GF_WORKS_OFFICE',
    name: "Works Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Campus Maintenance, Infrastructure & Estate Works Office",
    x: 550,
    y: 735,
    width: 75,
    height: 50,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 37,
    node_code: 'GF_OFFICE',
    name: "Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Main Administrative Office, Accounts and Admission Foyer",
    x: 635,
    y: 675,
    width: 70,
    height: 185,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 38,
    node_code: 'GF_AIDS',
    name: "AIDS HOD Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Artificial Intelligence & Data Science HOD Chamber and Office",
    x: 175,
    y: 815,
    width: 75,
    height: 65,
    icon: 'dept',
    
    photo: '/images/navigation/aids_room.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 39,
    node_code: 'GF_CURRENT_ROOM',
    name: "Current Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Current Affairs & Faculty Consultation Room",
    x: 255,
    y: 815,
    width: 75,
    height: 65,
    icon: 'room',
    
    photo: '/images/office.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 40,
    node_code: 'GF_ENTRANCE_CE',
    name: "Entrance",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: "Main Campus Portal Entrance with College Signboard & Garden",
    x: 370,
    y: 875,
    width: 140,
    height: 45,
    icon: 'entrance',
    
    photo: '/images/navigation/entrance_ce.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 41,
    node_code: 'GF_STEPS_ENTRANCE',
    name: "Stairs (Entrance Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Main entrance staircase leading up to 1st Floor administration",
    x: 485,
    y: 815,
    width: 50,
    height: 65,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 42,
    node_code: 'GF_PRINCIPAL',
    name: "Principal Chamber",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Executive Office',
    description: "College Principal and Executive Dean Secretariat Chamber",
    x: 575,
    y: 815,
    width: 110,
    height: 65,
    icon: 'office',
    
    photo: '/images/chamber.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 101,
    node_code: '1F_LIBRARY',
    name: "Library Block",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Library',
    description: "Central Library Block, study hall and book collection",
    x: 90,
    y: 102,
    width: 110,
    height: 95,
    icon: 'library',
    
    photo: '/static/images/placeholder_library.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 102,
    node_code: '1F_BANANA_L',
    name: "Banana Ground (West)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-West courtyard",
    x: 230,
    y: 102,
    width: 140,
    height: 95,
    icon: 'leaf',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 103,
    node_code: '1F_BANANA_R',
    name: "Banana Ground (East)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-East courtyard",
    x: 400,
    y: 102,
    width: 140,
    height: 95,
    icon: 'leaf',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 104,
    node_code: '1F_ROOM_108',
    name: "208",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 108, North East Wing",
    x: 535,
    y: 78,
    width: 90,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 105,
    node_code: '1F_ROOM_106',
    name: "206",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 106, Top Corridor East",
    x: 535,
    y: 126,
    width: 90,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 106,
    node_code: '1F_ROOM_109',
    name: "209",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 109, Far North East Corner",
    x: 635,
    y: 78,
    width: 70,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 107,
    node_code: '1F_ROOM_107',
    name: "207",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 107, North East Corner",
    x: 635,
    y: 126,
    width: 70,
    height: 48,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 108,
    node_code: '1F_CAED_LAB',
    name: "CAED Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computer Aided Engineering Drawing (CAED) Laboratory",
    x: 75,
    y: 235,
    width: 80,
    height: 105,
    icon: 'lab',
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 109,
    node_code: '1F_ROOM_103',
    name: "203",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 103, West Wing",
    x: 165,
    y: 235,
    width: 80,
    height: 105,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 110,
    node_code: '1F_GROUND_UPPER_W',
    name: "Ground (West Courtyard)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Courtyard',
    description: "Open courtyard between Room 103 and central walkway",
    x: 275,
    y: 235,
    width: 120,
    height: 105,
    icon: 'sun',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 111,
    node_code: '1F_GROUND_UPPER_E',
    name: "Ground (East Courtyard)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Courtyard',
    description: "Open courtyard between central walkway and Room 110",
    x: 435,
    y: 235,
    width: 120,
    height: 105,
    icon: 'sun',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 112,
    node_code: '1F_ROOM_110',
    name: "210",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 110, East Wing",
    x: 550,
    y: 210,
    width: 70,
    height: 50,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 113,
    node_code: '1F_ROOM_104',
    name: "204",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 104, East Wing",
    x: 550,
    y: 260,
    width: 70,
    height: 50,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 114,
    node_code: '1F_STAFF_EAST',
    name: "Staff Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Academic Faculty & Staff Chamber, East Wing",
    x: 635,
    y: 210,
    width: 70,
    height: 50,
    icon: 'staff',
    
    photo: '/images/navigation/cse_staff_room.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 115,
    node_code: '1F_ROOM_105',
    name: "205",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 105, East Wing",
    x: 635,
    y: 260,
    width: 70,
    height: 50,
    icon: 'room',
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 116,
    node_code: '1F_GIRLS_WASH',
    name: "Girls Washroom",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "Girls Sanitation & Restroom facility with wash area",
    x: 205,
    y: 350,
    width: 85,
    height: 70,
    icon: 'restroom',
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 117,
    node_code: '1F_CENTRAL_STAIRS',
    name: "Central Staircase Complex (Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Central double-flight grand staircase connecting 1st Floor to 1st Floor",
    x: 370,
    y: 350,
    width: 170,
    height: 70,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Central Corridor'
  },
  {
    id: 118,
    node_code: '1F_BOYS_WASH',
    name: "Boys Washroom",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "Boys Sanitation & Restroom facility with wash area",
    x: 535,
    y: 360,
    width: 75,
    height: 65,
    icon: 'restroom',
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 119,
    node_code: '1F_PLACEMENT',
    name: "Placement Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Training and Placement Cell, Corporate Relations Office",
    x: 635,
    y: 365,
    width: 70,
    height: 75,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 120,
    node_code: '1F_CHEM_ROOM',
    name: "Chemist-ry room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Engineering Chemistry Practical Laboratory & Instrumentation Room",
    x: 85,
    y: 390,
    width: 80,
    height: 75,
    icon: 'lab',
    
    photo: '/images/navigation/chemistry_lab.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 121,
    node_code: '1F_ROOM_101',
    name: "201",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 101, West Wing (101- LECTURE HALL)",
    x: 85,
    y: 475,
    width: 80,
    height: 80,
    icon: 'room',
    
    photo: '/images/navigation/room_101.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 122,
    node_code: '1F_CHEM_STAFF',
    name: "Chemistry Staff",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Chemistry Faculty and Laboratory Instructors Staff Room",
    x: 205,
    y: 435,
    width: 85,
    height: 48,
    icon: 'staff',
    
    photo: '/images/navigation/chemistry_staff.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 123,
    node_code: '1F_ROOM_102',
    name: "202",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 102, West Wing (102- LECTURE HALL)",
    x: 205,
    y: 495,
    width: 85,
    height: 65,
    icon: 'room',
    
    photo: '/images/navigation/room_102.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 124,
    node_code: '1F_GROUND_MID',
    name: "Ground",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Courtyard',
    description: "Central Quadrangle open lawn and assembly ground",
    x: 370,
    y: 475,
    width: 210,
    height: 110,
    icon: 'sun',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 125,
    node_code: '1F_LAB_3',
    name: "LAB 3",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computing and Electronics Hardware Laboratory 3",
    x: 550,
    y: 475,
    width: 75,
    height: 110,
    icon: 'lab',
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 126,
    node_code: '1F_SEMINAR',
    name: "Seminar Welfare",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Auditorium',
    description: "Main Campus Seminar Hall & Student Welfare Auditorium",
    x: 635,
    y: 485,
    width: 70,
    height: 135,
    icon: 'audi',
    
    photo: '/static/images/placeholder_audi.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 127,
    node_code: '1F_STEPS_MID_W',
    name: "Stairs (West Corridor Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase on west hallway connecting to 1st Floor",
    x: 310,
    y: 550,
    width: 60,
    height: 26,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Central Corridor'
  },
  {
    id: 128,
    node_code: '1F_STEPS_MID_E',
    name: "Stairs (East Corridor Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase on east hallway connecting to 1st Floor",
    x: 420,
    y: 575,
    width: 60,
    height: 26,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Central Corridor'
  },
  {
    id: 129,
    node_code: '1F_LAB_2',
    name: "LAB 2",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computer Programming and Systems Laboratory 2",
    x: 85,
    y: 635,
    width: 80,
    height: 105,
    icon: 'lab',
    
    photo: '/images/navigation/computer_lab_2.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 130,
    node_code: '1F_LAB_1',
    name: "LAB 1",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computer Hardware and Networking Laboratory 1",
    x: 85,
    y: 760,
    width: 80,
    height: 125,
    icon: 'lab',
    
    photo: '/images/navigation/computer_lab_1.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 131,
    node_code: '1F_EC_HOD_W',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (West)",
    x: 205,
    y: 635,
    width: 85,
    height: 105,
    icon: 'office',
    
    photo: '/images/chamber.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 132,
    node_code: '1F_STORE_ROOM',
    name: "Store Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Store Room',
    description: "Departmental Equipment and Lab Store Room",
    x: 205,
    y: 725,
    width: 85,
    height: 70,
    icon: 'store',
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'West Corridor'
  },
  {
    id: 133,
    node_code: '1F_KABADDI_GROUND',
    name: "Kabaddi Ground",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Sports Ground',
    description: "Official College Kabaddi Sports Court & Outdoor Quadrangle",
    x: 370,
    y: 675,
    width: 220,
    height: 165,
    icon: 'trophy',
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Central Courtyard'
  },
  {
    id: 134,
    node_code: '1F_EC_HOD_E',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (East)",
    x: 550,
    y: 615,
    width: 75,
    height: 65,
    icon: 'office',
    
    photo: '/images/chamber.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 135,
    node_code: '1F_STUDENT_WELFARE',
    name: "Student Welfare Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Student Affairs, Scholarship & Welfare Directorate",
    x: 550,
    y: 675,
    width: 75,
    height: 50,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 136,
    node_code: '1F_WORKS_OFFICE',
    name: "Works Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Campus Maintenance, Infrastructure & Estate Works Office",
    x: 550,
    y: 735,
    width: 75,
    height: 50,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 137,
    node_code: '1F_OFFICE',
    name: "Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Main Administrative Office, Accounts and Admission Foyer",
    x: 635,
    y: 675,
    width: 70,
    height: 185,
    icon: 'office',
    
    photo: '/images/office.jpg',
    corridor: 'East Corridor'
  },
  {
    id: 138,
    node_code: '1F_AIDS',
    name: "AIDS HOD Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Artificial Intelligence & Data Science HOD Chamber and Office",
    x: 175,
    y: 815,
    width: 75,
    height: 65,
    icon: 'dept',
    
    photo: '/images/navigation/aids_room.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 139,
    node_code: '1F_CURRENT_ROOM',
    name: "Current Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Current Affairs & Faculty Consultation Room",
    x: 255,
    y: 815,
    width: 75,
    height: 65,
    icon: 'room',
    
    photo: '/images/office.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 140,
    node_code: '1F_ENTRANCE_CE',
    name: "1st Floor Foyer",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Entrance / Gate',
    description: "Main Campus Portal Entrance with College Signboard & Garden",
    x: 370,
    y: 875,
    width: 140,
    height: 45,
    icon: 'entrance',
    
    photo: '/images/navigation/entrance_ce.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 141,
    node_code: '1F_STEPS_ENTRANCE',
    name: "Stairs (1st Floor Foyer Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Main entrance staircase leading up to 1st Floor administration",
    x: 485,
    y: 815,
    width: 50,
    height: 65,
    icon: 'stairs',
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'South Corridor'
  },
  {
    id: 142,
    node_code: '1F_PRINCIPAL',
    name: "Principal Chamber",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Executive Office',
    description: "College Principal and Executive Dean Secretariat Chamber",
    x: 575,
    y: 815,
    width: 110,
    height: 65,
    icon: 'office',
    
    photo: '/images/chamber.jpg',
    corridor: 'South Corridor'
  }
];

export default function CampusNavigation({
  currentUser,
  onBack,
  initialDestination,
  initialQuery,
  initialFloor,
  initialBuilding
}) {
  const isMainAdmin = Boolean(
    currentUser &&
    (currentUser.role === 'admin' ||
     currentUser.role === 'main_admin' ||
     currentUser.is_main_admin === true)
  );

  const [activeFloor, setActiveFloor] = useState(initialFloor || 'Ground Floor');
  const [nodes, setNodes] = useState(INITIAL_BLUEPRINT_NODES);

  // Search & Navigation Selection State
  const [sourceId, setSourceId] = useState('GF_ENTRANCE_CE');
  const [destinationId, setDestinationId] = useState(initialDestination || 'GF_ROOM_101');
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Selected Location for Real Photo Viewer
  const [selectedLocation, setSelectedLocation] = useState(() => {
    return INITIAL_BLUEPRINT_NODES.find(n => n.node_code === (initialDestination || 'GF_ROOM_101')) || INITIAL_BLUEPRINT_NODES[0];
  });

  // Interactive Map View State (Pan & Zoom)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);

  // Step-by-Step Walk Animation
  const [navigatingStep, setNavigatingStep] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  // Admin Editing State
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [adminStatusMessage, setAdminStatusMessage] = useState('');

  // Sync with remote nodes if server is running
  useEffect(() => {
    fetch('http://localhost:5001/api/navigation/nodes')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.nodes && d.nodes.length > 0) {
          setNodes(prevNodes => {
            const map = new Map(prevNodes.map(n => [n.node_code, n]));
            d.nodes.forEach(remoteNode => {
              const local = map.get(remoteNode.node_code);
              map.set(remoteNode.node_code, {
                ...remoteNode,
                isStaircase: remoteNode.category === 'Staircase' || remoteNode.node_code.includes('STEPS') || !!(local && local.isStaircase),
                photo: remoteNode.photo || (local && local.photo) || '/static/images/placeholder_node.jpg',
                width: remoteNode.width || (local && local.width) || 75,
                height: remoteNode.height || (local && local.height) || 45,
                icon: (local && local.icon) || 'room'
              });
            });
            return Array.from(map.values());
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialFloor && (initialFloor === 'Ground Floor' || initialFloor === '1st Floor')) {
      setActiveFloor(initialFloor);
    }
  }, [initialFloor]);

  const currentFloorNodes = useMemo(() => {
    return nodes.filter(n => n.floor === activeFloor);
  }, [nodes, activeFloor]);

  const sourceNode = useMemo(() => {
    return nodes.find(n => n.node_code === sourceId || n.id === Number(sourceId));
  }, [nodes, sourceId]);

  const destNode = useMemo(() => {
    return nodes.find(n => n.node_code === destinationId || n.id === Number(destinationId));
  }, [nodes, destinationId]);

  const isMultiFloorRoute = Boolean(sourceNode && destNode && sourceNode.floor !== destNode.floor);

  const nearestStaircase = useMemo(() => {
    if (!isMultiFloorRoute || !sourceNode) return null;
    const floorStairs = nodes.filter(n => n.floor === sourceNode.floor && n.isStaircase);
    if (floorStairs.length === 0) return null;
    return floorStairs.reduce((closest, stair) => {
      const d = Math.hypot(stair.x - sourceNode.x, stair.y - sourceNode.y);
      return d < closest.dist ? { node: stair, dist: d } : closest;
    }, { node: floorStairs[0], dist: 999999 }).node;
  }, [isMultiFloorRoute, sourceNode, nodes]);

  const destFloorStaircase = useMemo(() => {
    if (!isMultiFloorRoute || !nearestStaircase || !destNode) return null;
    return nodes.find(n => n.floor === destNode.floor && n.isStaircase && Math.hypot(n.x - nearestStaircase.x, n.y - nearestStaircase.y) < 100) || null;
  }, [isMultiFloorRoute, nearestStaircase, destNode, nodes]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return nodes.filter(loc => {
      const matchSearch = !q || loc.name.toLowerCase().includes(q) || loc.category.toLowerCase().includes(q) || (loc.description && loc.description.toLowerCase().includes(q));
      const matchCategory = !categoryFilter || loc.category === categoryFilter;
      const matchFloor = loc.floor === activeFloor;
      return matchSearch && matchCategory && matchFloor;
    });
  }, [nodes, searchQuery, categoryFilter, activeFloor]);

  // Google Maps Blue Polyline Route Path along corridors
  const googleMapsRoute = useMemo(() => {
    if (!sourceNode || !destNode) return '';
    
    // Helper to generate orthogonal corridor path between two nodes
    const makeCorridorPath = (from, to) => {
      // Find nearest corridor coordinate
      const midY = from.y > 600 && to.y > 600 ? 760 : (from.y > 350 && to.y > 350 ? 540 : 160);
      const spineX = from.x < 300 ? 140 : (from.x > 500 ? 590 : 370);
      return `${from.x},${from.y} ${spineX},${from.y} ${spineX},${to.y} ${to.x},${to.y}`;
    };

    if (!isMultiFloorRoute) {
      if (sourceNode.floor !== activeFloor) return '';
      return makeCorridorPath(sourceNode, destNode);
    } else {
      if (activeFloor === sourceNode.floor && nearestStaircase) {
        return makeCorridorPath(sourceNode, nearestStaircase);
      } else if (activeFloor === destNode.floor && destFloorStaircase) {
        return makeCorridorPath(destFloorStaircase, destNode);
      }
    }
    return '';
  }, [sourceNode, destNode, isMultiFloorRoute, activeFloor, nearestStaircase, destFloorStaircase]);

  // Step-by-Step Navigation Guide (Google Maps Turn-by-Turn)
  const stepByStepGuide = useMemo(() => {
    if (!sourceNode || !destNode) return [];
    if (sourceNode.node_code === destNode.node_code) {
      return [{
        icon: '🎯',
        title: `You are at ${destNode.name}`,
        instruction: `You have arrived at your destination (${destNode.name} - ${destNode.category}).`
      }];
    }

    const steps = [];
    steps.push({
      icon: '🟢',
      title: `Start at ${sourceNode.name}`,
      instruction: `Exit ${sourceNode.name} onto the ${sourceNode.corridor || 'corridor hallway'}.`
    });

    if (!isMultiFloorRoute) {
      // Same floor guide
      if (Math.abs(destNode.y - sourceNode.y) > 40) {
        const direction = destNode.y < sourceNode.y ? 'North (towards upper academic wing)' : 'South (towards entrance & offices)';
        steps.push({
          icon: '🚶',
          title: 'Walk along Corridor',
          instruction: `Head ${direction} along the main hallway past ${destNode.y < sourceNode.y ? 'Kabaddi Ground & Central Courtyard' : 'Central Hallway'}.`
        });
      }

      if (Math.abs(destNode.x - sourceNode.x) > 40) {
        const turn = destNode.x < sourceNode.x ? 'Turn Left (West wing)' : 'Turn Right (East wing)';
        steps.push({
          icon: destNode.x < sourceNode.x ? '⬅️' : '➡️',
          title: turn,
          instruction: `Take the walkway turning towards ${destNode.corridor || 'the destination wing'}.`
        });
      }

      steps.push({
        icon: '📍',
        title: `Arrive at ${destNode.name}`,
        instruction: `Your destination, ${destNode.name} (${destNode.category}), will be directly in front of you.`
      });
    } else {
      // Multi-floor transition guide
      steps.push({
        icon: '🪜',
        title: `Walk to ${nearestStaircase?.name || 'Staircase'}`,
        instruction: `Follow the green corridor markers towards the nearest staircase (${nearestStaircase?.name || 'Staircase'}).`
      });
      steps.push({
        icon: '⬆️',
        title: `Climb Stairs to ${destNode.floor}`,
        instruction: `Take the stairs up to ${destNode.floor} and switch map view.`
      });
      steps.push({
        icon: '🚶',
        title: `Follow ${destNode.floor} Corridor`,
        instruction: `Walk along the ${destNode.corridor || 'hallway'} towards ${destNode.name}.`
      });
      steps.push({
        icon: '📍',
        title: `Arrive at ${destNode.name}`,
        instruction: `Arrive at ${destNode.name} (${destNode.category}) on ${destNode.floor}.`
      });
    }

    return steps;
  }, [sourceNode, destNode, isMultiFloorRoute, nearestStaircase]);

  // Click position handler
  const handlePositionClick = (location) => {
    if (adminEditMode && isMainAdmin) {
      setEditingNode(location);
      return;
    }
    setSelectedLocation(location);
    setDestinationId(location.node_code);
    if (location.floor !== activeFloor) {
      setActiveFloor(location.floor);
    }
  };

  const handleSwapDirections = () => {
    const temp = sourceId;
    setSourceId(destinationId);
    setDestinationId(temp);
    const newDest = nodes.find(n => n.node_code === temp);
    if (newDest) {
      setSelectedLocation(newDest);
      if (newDest.floor !== activeFloor) setActiveFloor(newDest.floor);
    }
  };

  const handleResetActivePath = () => {
    setSourceId('GF_ENTRANCE_CE');
    setDestinationId('GF_ROOM_101');
    setSelectedLocation(nodes.find(n => n.node_code === 'GF_ROOM_101') || nodes[0]);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setIsNavigating(false);
    setNavigatingStep(0);
  };

  // Helper for little marker icon
  const getMarkerIcon = (node) => {
    if (node.isStaircase) return '🪜';
    if (node.node_code === 'GF_ENTRANCE_CE' || node.category.includes('Entrance')) return '🚪';
    if (node.category.includes('Library')) return '📚';
    if (node.category.includes('Lab')) return '🔬';
    if (node.category.includes('Classroom') || /^\d{3}$/.test(node.name)) return '🏫';
    if (node.category.includes('Restroom') || node.name.includes('Washroom')) return '🚻';
    if (node.category.includes('Sports') || node.name.includes('Ground')) return '🏆';
    if (node.category.includes('Office') || node.category.includes('Chamber')) return '👔';
    return '📍';
  };

  return (
    <div
      className="min-h-full px-3 py-5 text-slate-100 sm:px-6"
      style={{
        background: 'radial-gradient(ellipse at top right, rgba(37, 99, 235, 0.15), transparent 45%), linear-gradient(145deg, #0b112c, #111a42 55%, #080d21)'
      }}
    >
      <div className="mx-auto max-w-[1600px]">
        {/* Header Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/20 pb-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 rounded-xl border border-blue-400/30 bg-[#141d47] px-3 py-2 text-xs font-bold text-blue-300 shadow hover:bg-blue-600/20 transition"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            )}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 border border-blue-400/40 px-3 py-0.5 text-[11px] font-bold text-blue-300">
                <Compass className="h-3.5 w-3.5" />
                Campus 360 Indoor Map
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl mt-1">
                GEC Hassan Indoor Navigation &amp; Blueprint
              </h1>
            </div>
          </div>

          {/* Admin Mode Switch */}
          <div className="flex items-center gap-2">
            {isMainAdmin && (
              <button
                type="button"
                onClick={() => setAdminEditMode(prev => !prev)}
                className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  adminEditMode
                    ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                    : 'border border-amber-400/50 bg-[#1c2452] text-amber-200 hover:bg-amber-500/20'
                }`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                {adminEditMode ? 'Admin Edit ON' : 'Edit Blueprint Data'}
              </button>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* GOOGLE MAPS STYLE SEARCH & ROUTE BAR (Matches Image 1)                   */}
        {/* ========================================================================= */}
        <div className="mb-4 rounded-2xl border border-blue-500/30 bg-[#12193b]/95 p-3.5 shadow-xl backdrop-blur-md">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Origin & Destination with Swap */}
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Origin (Blue GPS Point) */}
              <div className="relative flex-1">
                <div className="flex items-center rounded-xl border border-blue-400/50 bg-[#1a234f] px-3 py-2 text-xs shadow-inner">
                  <span className="flex h-3.5 w-3.5 shrink-0 rounded-full bg-blue-500 ring-4 ring-blue-500/25 mr-2.5"></span>
                  <div className="flex-1">
                    <span className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider">Your Location / Start</span>
                    <select
                      value={sourceId}
                      onChange={(e) => setSourceId(e.target.value)}
                      className="w-full bg-transparent font-bold text-white outline-none cursor-pointer"
                    >
                      <optgroup label="Ground Floor">
                        {nodes.filter(n => n.floor === 'Ground Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                      <optgroup label="1st Floor">
                        {nodes.filter(n => n.floor === '1st Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>
              </div>

              {/* Swap Button */}
              <button
                type="button"
                onClick={handleSwapDirections}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-400/40 bg-[#1c2452] text-blue-300 hover:bg-blue-600 hover:text-white transition shadow self-center cursor-pointer"
                title="Swap Start and Destination"
              >
                <span className="text-base font-black">⇅</span>
              </button>

              {/* Destination (Red Google Maps Pin) */}
              <div className="relative flex-1">
                <div className="flex items-center rounded-xl border border-red-400/50 bg-[#1a234f] px-3 py-2 text-xs shadow-inner">
                  <span className="text-red-400 mr-2.5 text-base">📍</span>
                  <div className="flex-1">
                    <span className="block text-[10px] font-bold text-red-300 uppercase tracking-wider">Destination</span>
                    <select
                      value={destinationId}
                      onChange={(e) => {
                        setDestinationId(e.target.value);
                        const target = nodes.find(n => n.node_code === e.target.value);
                        if (target) {
                          setSelectedLocation(target);
                          if (target.floor !== activeFloor) setActiveFloor(target.floor);
                        }
                      }}
                      className="w-full bg-transparent font-bold text-white outline-none cursor-pointer"
                    >
                      <optgroup label="Ground Floor">
                        {nodes.filter(n => n.floor === 'Ground Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                      <optgroup label="1st Floor">
                        {nodes.filter(n => n.floor === '1st Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Floor Selector Buttons */}
            <div className="flex items-center gap-2 self-center">
              <button
                type="button"
                onClick={() => setActiveFloor('Ground Floor')}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                  activeFloor === 'Ground Floor'
                    ? 'border-2 border-blue-400 bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                    : 'border border-blue-400/20 bg-[#182046] text-slate-300 hover:bg-[#202959]'
                }`}
              >
                🏢 Ground Floor
              </button>
              <button
                type="button"
                onClick={() => setActiveFloor('1st Floor')}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                  activeFloor === '1st Floor'
                    ? 'border-2 border-blue-400 bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                    : 'border border-blue-400/20 bg-[#182046] text-slate-300 hover:bg-[#202959]'
                }`}
              >
                🏢 1st Floor
              </button>
            </div>
          </div>
        </div>

        {/* Multi-floor transition notification */}
        {isMultiFloorRoute && (
          <div className="mb-3 rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-xs text-amber-200 shadow flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>Multi-Floor Route:</strong> Start at <strong>{sourceNode?.name}</strong> ({sourceNode?.floor}) &rarr; Take stairs at <strong>{nearestStaircase?.name}</strong> &rarr; Arrive at <strong>{destNode?.name}</strong> ({destNode?.floor}).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveFloor(activeFloor === 'Ground Floor' ? '1st Floor' : 'Ground Floor')}
              className="rounded-lg bg-amber-400 px-3 py-1 font-black text-slate-950 hover:bg-amber-300 transition"
            >
              Switch to {activeFloor === 'Ground Floor' ? '1st Floor' : 'Ground Floor'} View &rarr;
            </button>
          </div>
        )}

        {/* Main Grid: Left Steps Guide, Center Blueprint Map, Right Live Photo Inspector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)_320px]">
          {/* Column 1: Step-by-Step Navigation Guide (Replaces Distance Calculator) */}
          <aside className="space-y-3">
            <section className="rounded-2xl border border-blue-500/30 bg-[#131b3e]/95 p-3.5 shadow-lg">
              <div className="mb-2 flex items-center justify-between border-b border-slate-700/60 pb-2">
                <span className="flex items-center gap-2 text-xs font-black uppercase text-blue-300 tracking-wider">
                  <Navigation className="h-4 w-4 text-blue-400" />
                  Step-by-Step Guide
                </span>
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-extrabold text-blue-300 border border-blue-400/30">
                  Google Map Style
                </span>
              </div>

              {/* Turn-by-turn navigation list */}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {stepByStepGuide.map((step, idx) => {
                  const isCurrent = isNavigating && navigatingStep === idx;
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-xl p-2.5 border transition cursor-pointer ${
                        isCurrent
                          ? 'border-yellow-400 bg-yellow-500/15 ring-2 ring-yellow-400/40'
                          : 'border-slate-700/60 bg-[#1a234f] hover:bg-[#212c63]'
                      }`}
                      onClick={() => setNavigatingStep(idx)}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white shadow">
                        {step.icon}
                      </span>
                      <div className="text-xs">
                        <p className="font-bold text-white leading-tight">{step.title}</p>
                        <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{step.instruction}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Navigation Simulator */}
              <div className="mt-3 flex items-center gap-2 pt-2 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    setIsNavigating(prev => !prev);
                    if (!isNavigating) setNavigatingStep(0);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-black text-white hover:bg-blue-500 transition shadow"
                >
                  {isNavigating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isNavigating ? 'Pause Walk' : 'Start Navigation'}
                </button>
                {isNavigating && (
                  <button
                    type="button"
                    onClick={() => setNavigatingStep(s => Math.min(s + 1, stepByStepGuide.length - 1))}
                    className="flex items-center justify-center rounded-xl border border-blue-400/40 bg-[#1c2452] px-3 py-2 text-xs font-bold text-blue-300 hover:bg-blue-500 hover:text-white transition"
                    title="Next Step"
                  >
                    Next &rarr;
                  </button>
                )}
              </div>
            </section>

            {/* Quick Search & Directory */}
            <section className="rounded-2xl border border-blue-500/30 bg-[#131b3e]/95 p-3.5 shadow-lg">
              <h2 className="mb-2 flex items-center justify-between text-xs font-extrabold text-white uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <Search className="h-3.5 w-3.5 text-blue-400" />
                  {activeFloor} Directory
                </span>
                <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                  {filteredLocations.length} spots
                </span>
              </h2>

              <div className="mb-2 flex items-center rounded-lg border border-slate-700 bg-[#1a234f] px-2.5 py-1.5">
                <Search className="mr-2 h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 101, Lab, Entrance, HOD..."
                  className="w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
                />
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {filteredLocations.map(loc => {
                  const isDest = loc.node_code === destinationId;
                  const isSelected = loc.node_code === selectedLocation?.node_code;

                  return (
                    <button
                      key={loc.node_code}
                      type="button"
                      onClick={() => handlePositionClick(loc)}
                      className={`w-full rounded-xl border p-2 text-left transition cursor-pointer ${
                        isDest || isSelected
                          ? 'border-yellow-400 bg-yellow-500/20 shadow-md'
                          : 'border-slate-800 bg-[#182046]/70 hover:bg-[#202959]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className={`text-xs font-bold leading-tight ${isSelected || isDest ? 'text-yellow-300' : 'text-white'}`}>
                          {loc.name}
                        </span>
                        <span className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold bg-slate-800 text-slate-300">
                          {loc.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </aside>

          {/* Column 2: Exact CAD Blueprint SVG Interactive Map (Image 2) */}
          <div className="space-y-3">
            <div className={`relative rounded-2xl border border-blue-500/30 bg-[#0c1228] p-2 shadow-2xl ${
              isFullscreen ? 'fixed inset-3 z-50 bg-[#090d1f]' : ''
            }`}>
              {/* Map Viewport Controls */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-white">
                    Blueprint: <span className="text-blue-400">{activeFloor}</span>
                  </span>
                  {selectedLocation && (
                    <span className="rounded-full bg-yellow-400/20 border border-yellow-400/50 px-2.5 py-0.5 text-[11px] font-bold text-yellow-300 animate-pulse">
                      📍 Clicked: {selectedLocation.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.min(z + 0.15, 2.2))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title="Zoom In"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.max(z - 0.15, 0.7))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title="Zoom Out"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title="Reset Map View"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(f => !f)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
                  >
                    {isFullscreen ? <X className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Map SVG Container */}
              <div
                className={`relative overflow-hidden rounded-xl border border-blue-900/50 bg-[#0b112c] ${
                  isFullscreen ? 'h-[calc(100%-48px)]' : 'h-[620px] sm:h-[680px]'
                }`}
                onMouseDown={(e) => {
                  setIsPanning(true);
                  setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
                }}
                onMouseMove={(e) => {
                  if (isPanning) {
                    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
                  }
                }}
                onMouseUp={() => setIsPanning(false)}
                onMouseLeave={() => setIsPanning(false)}
                onWheel={(e) => {
                  if (e.deltaY < 0) setZoom(z => Math.min(z + 0.08, 2.2));
                  else setZoom(z => Math.max(z - 0.08, 0.7));
                }}
              >
                <svg
                  viewBox="0 0 740 960"
                  className="h-full w-full select-none cursor-grab active:cursor-grabbing"
                >
                  <defs>
                    {/* Glowing blue filter for Google Maps route */}
                    <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Yellow filter for destination glow */}
                    <filter id="yellowGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Architectural grid pattern */}
                    <pattern id="cadGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#141d40" strokeWidth="0.8" />
                    </pattern>
                  </defs>

                  <g transform={`translate(${pan.x + (740 * (1 - zoom)) / 2}, ${pan.y + (960 * (1 - zoom)) / 2}) scale(${zoom})`}>
                    {/* Canvas Background */}
                    <rect width="740" height="960" fill="#0b112c" />
                    <rect width="740" height="960" fill="url(#cadGrid)" />

                    {/* Outer Building Boundary (Double Royal Blue Outline matching Image 2) */}
                    <rect
                      x="20"
                      y="25"
                      width="690"
                      height="895"
                      fill="#0e1638"
                      stroke="#1d4ed8"
                      strokeWidth="3.5"
                    />
                    <rect
                      x="25"
                      y="30"
                      width="680"
                      height="885"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="1.2"
                    />

                    {/* ==================================================== */}
                    {/* CORRIDORS & PATHS (Dashed lines matching Image 2)     */}
                    {/* ==================================================== */}
                    <g className="corridors-lines" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="6 5" opacity="0.85">
                      {/* Top Corridor */}
                      <line x1="30" y1="155" x2="700" y2="155" />
                      {/* Middle Cross Corridor */}
                      <line x1="30" y1="540" x2="700" y2="540" />
                      {/* Bottom Entrance Corridor */}
                      <line x1="30" y1="850" x2="700" y2="850" />
                      {/* Vertical Hallway Spine West */}
                      <line x1="140" y1="155" x2="140" y2="850" />
                      {/* Vertical Hallway Spine Center-West */}
                      <line x1="250" y1="155" x2="250" y2="540" />
                      {/* Vertical Hallway Spine Center-East */}
                      <line x1="500" y1="155" x2="500" y2="850" />
                      {/* Vertical Hallway Spine East */}
                      <line x1="590" y1="155" x2="590" y2="850" />
                    </g>

                    {/* Corridor Blueprint Labels */}
                    <g fill="#60a5fa" fontSize="11" fontWeight="800" letterSpacing="3" textAnchor="middle" opacity="0.75">
                      <text x="370" y="160">-- Corridor --</text>
                      <text x="370" y="855">-- Entrance --</text>
                    </g>

                    {/* ==================================================== */}
                    {/* ROOMS & ARCHITECTURAL BLOCKS (Exact CAD from Image 2) */}
                    {/* ==================================================== */}
                    <g className="rooms-layer">
                      {currentFloorNodes.map(room => {
                        const isDest = room.node_code === destinationId;
                        const isSrc = room.node_code === sourceId;
                        const isSelected = room.node_code === selectedLocation?.node_code;
                        const isHighlighted = isDest || isSelected;
                        const w = room.width || 80;
                        const h = room.height || 50;
                        const rx = room.x - w / 2;
                        const ry = room.y - h / 2;
                        const isGroundCourt = room.category === 'Courtyard' || room.category === 'Sports Ground';
                        const isStairs = room.isStaircase;

                        return (
                          <g
                            key={room.node_code}
                            tabIndex="0"
                            role="button"
                            aria-label={`${room.name}. Click to view photo`}
                            onClick={() => handlePositionClick(room)}
                            className="cursor-pointer group"
                          >
                            {/* Room Rectangle */}
                            <rect
                              x={rx}
                              y={ry}
                              width={w}
                              height={h}
                              fill={
                                isHighlighted
                                  ? '#713f12'
                                  : isSrc
                                  ? '#064e3b'
                                  : isGroundCourt
                                  ? '#0f1d38'
                                  : isStairs
                                  ? '#191f42'
                                  : '#11183c'
                              }
                              stroke={
                                isHighlighted
                                  ? '#facc15'
                                  : isSrc
                                  ? '#34d399'
                                  : isGroundCourt
                                  ? '#2563eb'
                                  : '#2563eb'
                              }
                              strokeWidth={isHighlighted ? 3 : isSrc ? 2.5 : 2}
                              filter={isHighlighted ? 'url(#yellowGlow)' : undefined}
                              opacity="0.95"
                            />

                            {/* Destination Glowing Halo */}
                            {isHighlighted && (
                              <rect
                                x={rx - 3}
                                y={ry - 3}
                                width={w + 6}
                                height={h + 6}
                                fill="none"
                                stroke="#facc15"
                                strokeWidth="2"
                                strokeDasharray="5 3"
                                className="animate-spin-slow"
                              />
                            )}

                            {/* Staircase Hatching & Directional Arrows if Stairs */}
                            {isStairs && (
                              <g stroke="#60a5fa" strokeWidth="1" opacity="0.6">
                                <line x1={rx + 6} y1={ry + 8} x2={rx + w - 6} y2={ry + 8} />
                                <line x1={rx + 6} y1={ry + 16} x2={rx + w - 6} y2={ry + 16} />
                                <line x1={rx + 6} y1={ry + 24} x2={rx + w - 6} y2={ry + 24} />
                                <text x={room.x} y={room.y + 6} fill="#93c5fd" fontSize="13" textAnchor="middle" fontWeight="bold">
                                  {room.node_code === 'GF_STEPS_ENTRANCE' ? '↓' : '↑ ⇅ ↓'}
                                </text>
                              </g>
                            )}

                            {/* Room Title Text matching Image 2 */}
                            <text
                              x={room.x}
                              y={isStairs ? room.y - 12 : (h > 60 ? room.y - 4 : room.y + 3)}
                              textAnchor="middle"
                              fill={isHighlighted ? '#fef08a' : '#ffffff'}
                              fontSize={w < 80 ? '9.5' : (w > 120 ? '12.5' : '10.5')}
                              fontWeight="800"
                              pointerEvents="none"
                            >
                              {room.name}
                            </text>

                            {/* Category or Second Label */}
                            {h > 60 && !isStairs && (
                              <text
                                x={room.x}
                                y={room.y + 12}
                                textAnchor="middle"
                                fill={isHighlighted ? '#fde047' : '#93c5fd'}
                                fontSize="8.5"
                                fontWeight="700"
                                pointerEvents="none"
                              >
                                {room.category}
                              </text>
                            )}

                            {/* ==================================================== */}
                            {/* LITTLE MARKER ICON ON MARKED POSITION (User Req)     */}
                            {/* ==================================================== */}
                            <g transform={`translate(${rx + 12}, ${ry + 12})`}>
                              {isStairs ? (
                                <g>
                                  {/* Red double circle shape for steps (strits) */}
                                  <circle r="8.5" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="2" />
                                  <circle r="4.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                                </g>
                              ) : (
                                <g>
                                  <circle
                                    r="7.5"
                                    fill={isHighlighted ? '#facc15' : isSrc ? '#34d399' : '#1e3a8a'}
                                    stroke={isHighlighted ? '#ca8a04' : '#60a5fa'}
                                    strokeWidth="1.4"
                                  />
                                  <text
                                    x="0"
                                    y="3.5"
                                    textAnchor="middle"
                                    fontSize="8"
                                    fill={isHighlighted ? '#000000' : '#ffffff'}
                                  >
                                    {getMarkerIcon(room)}
                                  </text>
                                </g>
                              )}
                            </g>
                          </g>
                        );
                      })}
                    </g>

                    {/* ==================================================== */}
                    {/* GOOGLE MAPS STYLE BLUE ROUTE PATH (Image 1)          */}
                    {/* ==================================================== */}
                    {googleMapsRoute && (
                      <g className="google-maps-route" filter="url(#routeGlow)">
                        {/* Outer Glow Line */}
                        <polyline
                          points={googleMapsRoute}
                          fill="none"
                          stroke="#1d4ed8"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.9"
                        />
                        {/* Core Vibrant Blue Line */}
                        <polyline
                          points={googleMapsRoute}
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Animated Dash Highlight */}
                        <polyline
                          points={googleMapsRoute}
                          fill="none"
                          stroke="#93c5fd"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="8 6"
                          className="animate-pulse"
                        />
                      </g>
                    )}

                    {/* Floating Google Maps Walking Duration Badge on Path */}
                    {destNode && destNode.floor === activeFloor && (
                      <g transform={`translate(${(sourceNode?.x + destNode.x) / 2}, ${(sourceNode?.y + destNode.y) / 2})`}>
                        <rect
                          x="-38"
                          y="-13"
                          width="76"
                          height="26"
                          rx="8"
                          fill="#1d4ed8"
                          stroke="#60a5fa"
                          strokeWidth="1.5"
                          className="shadow-xl"
                        />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="900"
                        >
                          2 min walk 🚶
                        </text>
                      </g>
                    )}

                    {/* Origin Pin (Google Maps Blue Circle Marker) */}
                    {sourceNode && sourceNode.floor === activeFloor && (
                      <g transform={`translate(${sourceNode.x}, ${sourceNode.y})`}>
                        <circle r="18" fill="rgba(37, 99, 235, 0.3)" stroke="#3b82f6" strokeWidth="2" className="animate-ping" />
                        <circle r="8" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />
                        <circle r="3" fill="#ffffff" />
                      </g>
                    )}

                    {/* Destination Pin (Google Maps Red Teardrop Marker) */}
                    {destNode && destNode.floor === activeFloor && (
                      <g transform={`translate(${destNode.x}, ${destNode.y - 12})`}>
                        <path
                          d="M 0 0 C -8 -8, -10 -16, 0 -24 C 10 -16, 8 -8, 0 0 Z"
                          fill="#ef4444"
                          stroke="#ffffff"
                          strokeWidth="2"
                          filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))"
                        />
                        <circle cx="0" cy="-14" r="3.5" fill="#ffffff" />
                      </g>
                    )}
                  </g>
                </svg>

                {/* Floating Map Hint */}
                <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
                  <span>Pan &amp; Drag • Scroll to Zoom • Single Click ANY position to see its photo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Live Photo & Details Inspector */}
          <aside className="space-y-3">
            <section className="rounded-2xl border-2 border-yellow-400/60 bg-[#131b3e]/95 p-3.5 shadow-2xl">
              <div className="mb-2 flex items-center justify-between border-b border-slate-700/60 pb-2">
                <span className="flex items-center gap-1.5 text-xs font-black uppercase text-yellow-300 tracking-wider">
                  <Camera className="h-4 w-4 text-yellow-400" />
                  Clicked Position Photo
                </span>
                <span className="rounded-full bg-yellow-400/20 px-2 py-0.5 text-[10px] font-bold text-yellow-300">
                  Live View
                </span>
              </div>

              {selectedLocation ? (
                <div>
                  {/* Photo Display Container */}
                  <div
                    className="group relative h-48 w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950 cursor-pointer shadow-md"
                    onClick={() => setActivePhoto(selectedLocation)}
                  >
                    <img
                      src={selectedLocation.photo || '/static/images/placeholder_node.jpg'}
                      alt={selectedLocation.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = '/static/images/placeholder_node.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhoto(selectedLocation);
                      }}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/60 text-white hover:bg-black"
                      title="Open Large Photo"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-bold text-white">
                      <span className="truncate">{selectedLocation.name}</span>
                      <span className="shrink-0 rounded bg-blue-600 px-1.5 py-0.5 text-[9px]">Verified</span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black text-white">{selectedLocation.name}</h3>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold text-slate-300">
                        {selectedLocation.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {selectedLocation.description || 'College campus indoor location matching blueprint architecture.'}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
                      <MapPin className="h-3 w-3 text-blue-400" />
                      <span>{selectedLocation.floor} • {selectedLocation.corridor || 'Main Wing'}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3 flex flex-col gap-2 pt-2 border-t border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => setDestinationId(selectedLocation.node_code)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 py-2 text-xs font-black text-slate-950 hover:bg-yellow-300 transition cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Set as Destination
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceId(selectedLocation.node_code)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-400/40 bg-[#1b2247] py-2 text-xs font-bold text-blue-300 hover:bg-blue-600/20 transition cursor-pointer"
                    >
                      <Footprints className="h-3.5 w-3.5" />
                      Set as Starting Point
                    </button>
                    {isMainAdmin && (
                      <button
                        type="button"
                        onClick={() => setEditingNode(selectedLocation)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Admin: Edit Photo / Info
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  Click on any room or position on the blueprint map to view its photo.
                </div>
              )}
            </section>
          </aside>
        </div>

        {/* Modal: Large Photo Preview Modal */}
        {activePhoto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setActivePhoto(null)}
          >
            <div
              className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border-2 border-blue-500/50 bg-[#0f142e] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={activePhoto.photo || '/static/images/placeholder_node.jpg'}
                alt={activePhoto.name}
                className="max-h-[75vh] w-full object-contain"
                onError={(e) => {
                  e.currentTarget.src = '/static/images/placeholder_node.jpg';
                }}
              />
              <div className="p-4 bg-[#121838]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-white">{activePhoto.name}</h3>
                    <p className="text-xs text-slate-300">{activePhoto.description}</p>
                  </div>
                  <span className="rounded-lg bg-blue-500/20 border border-blue-400/30 px-2.5 py-1 text-xs font-bold text-blue-300">
                    {activePhoto.floor}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Main Admin Node Editor Modal */}
        {editingNode && isMainAdmin && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setEditingNode(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-[#161c3d] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
                <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-2">
                  <Edit3 className="h-4 w-4" />
                  Edit Blueprint Location: {editingNode.name}
                </h3>
                <button onClick={() => setEditingNode(null)} className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Location Name</label>
                  <input
                    type="text"
                    value={editingNode.name}
                    onChange={(e) => setEditingNode({ ...editingNode, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Category</label>
                  <input
                    type="text"
                    value={editingNode.category}
                    onChange={(e) => setEditingNode({ ...editingNode, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Description</label>
                  <textarea
                    rows="2"
                    value={editingNode.description || ''}
                    onChange={(e) => setEditingNode({ ...editingNode, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Photo URL / File Path</label>
                  <input
                    type="text"
                    value={editingNode.photo || ''}
                    onChange={(e) => setEditingNode({ ...editingNode, photo: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNode(null)}
                    className="rounded-xl border border-slate-700 px-4 py-2 font-bold text-slate-300 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNodes(prev => prev.map(n => n.node_code === editingNode.node_code ? editingNode : n));
                      setSelectedLocation(editingNode);
                      setEditingNode(null);
                      setAdminStatusMessage(`Updated ${editingNode.name} successfully!`);
                      setTimeout(() => setAdminStatusMessage(''), 4000);
                    }}
                    className="rounded-xl bg-amber-400 px-5 py-2 font-black text-slate-950 hover:bg-amber-300"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
