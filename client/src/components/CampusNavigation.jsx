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
  Maximize2
} from 'lucide-react';

// =========================================================================
// BLUEPRINT NODES: Hand-Drawn Blueprint Reconstruction with Real Photos
// =========================================================================
export const INITIAL_BLUEPRINT_NODES = [
  {
    id: 1,
    node_code: 'GF_ENTRANCE_CE',
    name: "Entrance CE",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: "Main campus portal entrance into Corridor 1 with college signboard & garden",
    x: 500,
    y: 810,
    width: 120,
    height: 44,
    
    photo: '/images/navigation/entrance_ce.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 2,
    node_code: 'GF_AIDS',
    name: "AI & DS Department",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Department',
    description: "Artificial Intelligence & Data Science department office & student desk",
    x: 375,
    y: 810,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/aids_room.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 3,
    node_code: 'GF_STAFF_WEST',
    name: "CSE Staff Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "CSE Faculty and Staff chamber, Corridor 1 West Wing",
    x: 260,
    y: 810,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/cse_staff_room.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 4,
    node_code: 'GF_LAB_1',
    name: "Lab 1 (Computer Lab 1)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Ground Floor Computing & Hardware Lab 1 (ಗಣಕಯಂತ್ರ ಪ್ರಯೋಗಾಲಯ-1)",
    x: 140,
    y: 810,
    width: 90,
    height: 40,
    
    photo: '/images/navigation/computer_lab_1.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 5,
    node_code: 'GF_LAB_2',
    name: "Lab 2 (Computer Lab 2)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Ground Floor Computing & Programming Lab 2",
    x: 140,
    y: 740,
    width: 90,
    height: 40,
    
    photo: '/images/navigation/computer_lab_2.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 6,
    node_code: 'GF_HOD_RND',
    name: "HOD Cabin / R&D (Raghu / Staff)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Head of Department, Research & Development Staff Chamber",
    x: 645,
    y: 810,
    width: 130,
    height: 44,
    
    photo: '/images/chamber.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 7,
    node_code: 'GF_FACULTY_SIR',
    name: "Faculty Cabin (Sir)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Faculty Staff Cabin, Corridor 1 East",
    x: 775,
    y: 810,
    width: 75,
    height: 38,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 8,
    node_code: 'GF_PRINCIPAL',
    name: "Principal Office (Principal Sir)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Executive Office',
    description: "Principal & Dean executive chamber",
    x: 935,
    y: 810,
    width: 110,
    height: 44,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 9,
    node_code: 'GF_OFFICE',
    name: "Administrative Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "General Administrative, Accounts & Student Affairs Office",
    x: 935,
    y: 700,
    width: 110,
    height: 44,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 10,
    node_code: 'GF_STEPS_1',
    name: "Staircase 1 (Office Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase 1 near Principal Room & Office leading to 1st Floor",
    x: 860,
    y: 760,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 11,
    node_code: 'GF_KABADDI_GROUND',
    name: "Kabaddi Ground / Courtyard",
    building: "Campus Courtyard",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Central outdoor sports courtyard and kabaddi ground between Corridor 1 and Corridor 2",
    x: 540,
    y: 690,
    width: 180,
    height: 60,
    
    photo: '/images/navigation/kabaddi_ground.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 12,
    node_code: 'GF_ROOM_101',
    name: "Room 101",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 101, Corridor 2 West Wing (101- LECTURE HALL)",
    x: 100,
    y: 620,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_101.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 13,
    node_code: 'GF_CHEM_LAB',
    name: "Chemistry Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Engineering Chemistry Practical Laboratory & Instrumentation",
    x: 100,
    y: 555,
    width: 90,
    height: 40,
    
    photo: '/images/navigation/chemistry_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 14,
    node_code: 'GF_ROOM_102',
    name: "Room 102",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 102, Corridor 2 (102- LECTURE HALL)",
    x: 185,
    y: 620,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_102.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 15,
    node_code: 'GF_CHEM_STAFF',
    name: "Chemistry Staff Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Chemistry Faculty and Lab Instructors Office",
    x: 185,
    y: 555,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/chemistry_staff.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 16,
    node_code: 'GF_STEPS_2',
    name: "Staircase 2 (Corridor 2 West Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase 2 West connection between GF and 1st Floor near Computing Lab",
    x: 260,
    y: 620,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 17,
    node_code: 'GF_STEPS_3',
    name: "Staircase 3 (Corridor 2 East Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase 3 East connection between GF and 1st Floor near Seminar Hall",
    x: 820,
    y: 620,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 18,
    node_code: 'GF_LAB_3',
    name: "Lab 3",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computing & Electronics Lab 3",
    x: 930,
    y: 620,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 19,
    node_code: 'GF_SEMINAR',
    name: "Seminar Hall",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Auditorium',
    description: "Main Campus Seminar Hall & Presentation Auditorium",
    x: 930,
    y: 555,
    width: 105,
    height: 44,
    
    photo: '/static/images/placeholder_audi.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 20,
    node_code: 'GF_STEPS_4',
    name: "Staircase 4 (Corridor 3 West Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "West Staircase connecting Corridor 3 to 1st Floor",
    x: 260,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 21,
    node_code: 'GF_STEPS_5',
    name: "Staircase 5 (Corridor 3 Center Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Center Staircase connecting Corridor 3 to 1st Floor",
    x: 540,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 22,
    node_code: 'GF_STEPS_6',
    name: "Staircase 6 (Left Central Vertical Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase at base of Left Central Corridor to 1st Floor",
    x: 420,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 23,
    node_code: 'GF_STEPS_7',
    name: "Staircase 7 (Right Central Vertical Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase at base of Right Central Corridor to 1st Floor",
    x: 660,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 24,
    node_code: 'GF_GIRLS_WASH',
    name: "Girls Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Girls Restroom & Sanitation Facility, Corridor 3",
    x: 195,
    y: 460,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 25,
    node_code: 'GF_ROOM_103',
    name: "Room 103",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 103, Corridor 3 West Wing",
    x: 195,
    y: 400,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 26,
    node_code: 'GF_MECH_SHED',
    name: "Mechanical Staff / Lab Shed",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Workshop',
    description: "Mechanical Engineering Workshop Shed & Fabrication Lab",
    x: 195,
    y: 340,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_workshop.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 27,
    node_code: 'GF_CADD_DESIGN',
    name: "CADD & Design Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Aided Design and 3D Modeling Laboratory",
    x: 100,
    y: 400,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 28,
    node_code: 'GF_GRAPHICS_LAB',
    name: "Graphics Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Engineering Graphics & Visual Simulation Lab",
    x: 100,
    y: 340,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 29,
    node_code: 'GF_ROOM_104',
    name: "Room 104",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 104, Corridor 3 East Wing",
    x: 745,
    y: 420,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 30,
    node_code: 'GF_ROOM_110',
    name: "Room 110",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 110, Corridor 3",
    x: 745,
    y: 360,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 31,
    node_code: 'GF_ROOM_105',
    name: "Room 105",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 105, Corridor 3",
    x: 885,
    y: 420,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 32,
    node_code: 'GF_BOYS_WASH_1',
    name: "Boys Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Boys Restroom facility near Network Lab",
    x: 885,
    y: 465,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 33,
    node_code: 'GF_COMP_NET_LAB',
    name: "Computer Network Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Networking protocols, CISCO switches and routing laboratory",
    x: 890,
    y: 365,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 34,
    node_code: 'GF_TRAINING_ROOM',
    name: "Training Room / Placement",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Placement training and corporate interview presentation hall",
    x: 995,
    y: 440,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 35,
    node_code: 'GF_TUTORIAL',
    name: "Tutorial Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Interactive tutorial and small group discussion chamber",
    x: 995,
    y: 360,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 36,
    node_code: 'GF_LIBRARY',
    name: "Central Library",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Library',
    description: "Central Library, digital catalog, reading area and reference archives",
    x: 130,
    y: 260,
    width: 125,
    height: 50,
    
    photo: '/static/images/placeholder_library.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 37,
    node_code: 'GF_STEPS_8',
    name: "Staircase 8 (North-West Library Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "North-West staircase near Central Library",
    x: 260,
    y: 260,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 38,
    node_code: 'GF_STEPS_9',
    name: "Staircase 9 (North-East Corridor Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "North-East staircase near Room 106 and Exit Gate",
    x: 660,
    y: 260,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 39,
    node_code: 'GF_EXIT_GATE',
    name: "Exit Gate Hall",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: "East wing campus exit hallway and foyer",
    x: 745,
    y: 260,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_gate.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 40,
    node_code: 'GF_ROOM_106',
    name: "Room 106",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 106, Top Corridor East",
    x: 835,
    y: 260,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 41,
    node_code: 'GF_ROOM_108',
    name: "Room 108",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 108, North Corridor",
    x: 835,
    y: 180,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 42,
    node_code: 'GF_ROOM_107',
    name: "Room 107",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 107, North East Wing",
    x: 940,
    y: 260,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 43,
    node_code: 'GF_ROOM_109',
    name: "Room 109",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 109, Far North East Corner",
    x: 940,
    y: 180,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 44,
    node_code: '1F_CSE_DEPT',
    name: "CSE Department Main Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Department',
    description: "Computer Science and Engineering department main office",
    x: 375,
    y: 810,
    width: 75,
    height: 38,
    
    photo: '/images/chamber.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 45,
    node_code: '1F_FACULTY_WEST',
    name: "Faculty Staff Room (1st Floor)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Faculty Staff Room for 1st Floor departments",
    x: 260,
    y: 810,
    width: 75,
    height: 38,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 46,
    node_code: '1F_CSE_LAB_1',
    name: "CSE Advanced Computing Lab 1",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Cloud Computing, AI & Machine Learning Lab",
    x: 140,
    y: 810,
    width: 90,
    height: 40,
    
    photo: '/images/navigation/computer_lab_1.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 47,
    node_code: '1F_CSE_LAB_2',
    name: "CSE Software Engineering Lab 2",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Full-stack software engineering and project laboratory",
    x: 140,
    y: 740,
    width: 90,
    height: 40,
    
    photo: '/images/navigation/computer_lab_2.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 48,
    node_code: '1F_HOD_CSE',
    name: "HOD Cabin - CSE Department",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Head of Computer Science & Engineering department office",
    x: 645,
    y: 810,
    width: 130,
    height: 44,
    
    photo: '/images/chamber.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 49,
    node_code: '1F_FACULTY_EAST',
    name: "Senior Professors Cabin",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Senior Academic Staff & Research Advisors office",
    x: 775,
    y: 810,
    width: 75,
    height: 38,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 50,
    node_code: '1F_DEAN_OFFICE',
    name: "Dean Academics Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Executive Office',
    description: "Dean of Academic Affairs executive chamber",
    x: 935,
    y: 810,
    width: 110,
    height: 44,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 51,
    node_code: '1F_BOARD_ROOM',
    name: "Executive Board Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "College governing council and syndicate meeting chamber",
    x: 935,
    y: 700,
    width: 110,
    height: 44,
    
    photo: '/images/office.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 52,
    node_code: '1F_STEPS_1',
    name: "Staircase 1 (1st Floor Office Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 1 connection from 1st Floor down to Ground Floor",
    x: 860,
    y: 760,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 1'
  },
  {
    id: 53,
    node_code: '1F_ROOM_201',
    name: "Room 201",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 201, Corridor 2 West Wing",
    x: 100,
    y: 620,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_101.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 54,
    node_code: '1F_PHYSICS_LAB',
    name: "Engineering Physics Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Optics, Laser and Semiconductor Physics Laboratory",
    x: 100,
    y: 555,
    width: 90,
    height: 40,
    
    photo: '/images/navigation/chemistry_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 55,
    node_code: '1F_ROOM_202',
    name: "Room 202",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 202, Corridor 2 West Wing",
    x: 185,
    y: 620,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_102.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 56,
    node_code: '1F_PHYSICS_STAFF',
    name: "Physics Staff Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Physics department faculty room",
    x: 185,
    y: 555,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/chemistry_staff.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 57,
    node_code: '1F_STEPS_2',
    name: "Staircase 2 (1st Floor West Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 2 connection from 1st Floor down to Ground Floor",
    x: 260,
    y: 620,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 58,
    node_code: '1F_STEPS_3',
    name: "Staircase 3 (1st Floor East Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 3 connection from 1st Floor down to Ground Floor",
    x: 820,
    y: 620,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 59,
    node_code: '1F_EC_LAB',
    name: "VLSI & Embedded Systems Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Electronics, Microcontrollers and FPGA Design Lab",
    x: 930,
    y: 620,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 2'
  },
  {
    id: 60,
    node_code: '1F_CONFERENCE_HALL',
    name: "Academic Conference Hall",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Auditorium',
    description: "1st Floor Academic Seminar & Symposium Hall",
    x: 930,
    y: 555,
    width: 105,
    height: 44,
    
    photo: '/static/images/placeholder_audi.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 61,
    node_code: '1F_STEPS_4',
    name: "Staircase 4 (1st Floor West Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 4 connection from 1st Floor down to Ground Floor",
    x: 260,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 62,
    node_code: '1F_STEPS_5',
    name: "Staircase 5 (1st Floor Center Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 5 connection from 1st Floor down to Ground Floor",
    x: 540,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 63,
    node_code: '1F_STEPS_6',
    name: "Staircase 6 (1st Floor Left Central Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 6 connection from 1st Floor down to Ground Floor",
    x: 420,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 64,
    node_code: '1F_STEPS_7',
    name: "Staircase 7 (1st Floor Right Central Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 7 connection from 1st Floor down to Ground Floor",
    x: 660,
    y: 460,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 65,
    node_code: '1F_GIRLS_WASH_2',
    name: "Girls Washroom (1st Floor)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "1st Floor Girls Restroom facility",
    x: 195,
    y: 460,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 66,
    node_code: '1F_ROOM_203',
    name: "Room 203",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 203, Corridor 3 West Wing",
    x: 195,
    y: 400,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 67,
    node_code: '1F_MECH_DEPT',
    name: "Mechanical Dept Faculty Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Department',
    description: "Mechanical Engineering departmental staff room",
    x: 195,
    y: 340,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_workshop.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 68,
    node_code: '1F_SIMULATION_LAB',
    name: "CAD / FEA Simulation Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Finite Element Analysis and ANSYS simulation laboratory",
    x: 100,
    y: 400,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 69,
    node_code: '1F_ROBOTICS_LAB',
    name: "Robotics & Automation Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Industrial robotics, IoT and automation center",
    x: 100,
    y: 340,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 70,
    node_code: '1F_ROOM_204',
    name: "Room 204",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 204, Corridor 3 East Wing",
    x: 745,
    y: 420,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 71,
    node_code: '1F_ROOM_210',
    name: "Room 210",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 210, Corridor 3",
    x: 745,
    y: 360,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 72,
    node_code: '1F_ROOM_205',
    name: "Room 205",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 205, Corridor 3",
    x: 885,
    y: 420,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 73,
    node_code: '1F_BOYS_WASH_3',
    name: "Boys Washroom (1st Floor)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "1st Floor Boys Restroom facility",
    x: 885,
    y: 465,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_node.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 74,
    node_code: '1F_AI_RESEARCH_LAB',
    name: "AI & Data Intelligence Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Deep Learning, NLP and Neural Compute cluster room",
    x: 890,
    y: 365,
    width: 90,
    height: 40,
    
    photo: '/static/images/placeholder_lab.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 75,
    node_code: '1F_SEMINAR_2',
    name: "Mini Seminar Hall 2",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Auditorium',
    description: "Departmental seminar and technical colloquium chamber",
    x: 995,
    y: 440,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 76,
    node_code: '1F_INCUBATION_CELL',
    name: "Innovation & Incubation Cell",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Startup incubator, patent filing and entrepreneurship cell",
    x: 995,
    y: 360,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_admin.jpg',
    corridor: 'Corridor 3'
  },
  {
    id: 77,
    node_code: '1F_DIGITAL_LIBRARY',
    name: "Digital Library & E-Learning",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Library',
    description: "E-journal terminals, IEEE digital access and study booths",
    x: 130,
    y: 260,
    width: 125,
    height: 50,
    
    photo: '/static/images/placeholder_library.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 78,
    node_code: '1F_STEPS_8',
    name: "Staircase 8 (1st Floor North-West Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 8 connection from 1st Floor down to Ground Floor",
    x: 260,
    y: 260,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 79,
    node_code: '1F_STEPS_9',
    name: "Staircase 9 (1st Floor North-East Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 9 connection from 1st Floor down to Ground Floor",
    x: 660,
    y: 260,
    width: 44,
    height: 44,
    isStaircase: true,
    photo: '/images/navigation/lab_near_steps.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 80,
    node_code: '1F_EXIT_GATE_2',
    name: "1st Floor North Foyer",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Entrance / Gate',
    description: "North wing balcony and assembly foyer",
    x: 745,
    y: 260,
    width: 75,
    height: 38,
    
    photo: '/static/images/placeholder_gate.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 81,
    node_code: '1F_ROOM_206',
    name: "Room 206",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 206, 1st Floor North East Wing",
    x: 835,
    y: 260,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_101.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 82,
    node_code: '1F_ROOM_208',
    name: "Room 208",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 208, 1st Floor North Wing",
    x: 835,
    y: 180,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_101.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 83,
    node_code: '1F_ROOM_207',
    name: "Room 207",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 207, 1st Floor East Wing",
    x: 940,
    y: 260,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_102.jpg',
    corridor: 'Top Corridor'
  },
  {
    id: 84,
    node_code: '1F_ROOM_209',
    name: "Room 209",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 209, North East Corner",
    x: 940,
    y: 180,
    width: 75,
    height: 38,
    
    photo: '/images/navigation/room_102.jpg',
    corridor: 'Top Corridor'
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
  // Check if current user is Main Admin (has full permissions to edit data, photos, and distance measuring details)
  const isMainAdmin = Boolean(
    currentUser &&
    (currentUser.role === 'admin' ||
     currentUser.role === 'main_admin' ||
     currentUser.is_main_admin === true)
  );

  // Active Floor Selection: 'Ground Floor' or '1st Floor' (Two distinct parts requested)
  const [activeFloor, setActiveFloor] = useState(initialFloor || 'Ground Floor');

  // Navigation Nodes & Calibration State
  const [nodes, setNodes] = useState(INITIAL_BLUEPRINT_NODES);
  const [calibration, setCalibration] = useState({
    scale_meters_per_px: 0.25,
    walking_speed_mps: 1.2,
    staircase_climb_seconds: 25
  });

  // Selection & Search State
  const [sourceId, setSourceId] = useState('GF_ENTRANCE_CE');
  const [destinationId, setDestinationId] = useState(initialDestination || 'GF_KABADDI_GROUND');
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Selected Room Inspector state (Shows photo immediately when ANY position is clicked!)
  const [selectedLocation, setSelectedLocation] = useState(() => {
    return INITIAL_BLUEPRINT_NODES.find(n => n.node_code === (initialDestination || 'GF_ENTRANCE_CE')) || INITIAL_BLUEPRINT_NODES[0];
  });
  
  // Map Viewport & UI State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [activePhoto, setActivePhoto] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Main Admin Edit & Calibration Modes
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [showCalibrationModal, setShowCalibrationModal] = useState(false);
  const [adminStatusMessage, setAdminStatusMessage] = useState('');
  const fileInputRef = useRef(null);

  // Load from backend API if available, with smooth fallback to initialized nodes
  useEffect(() => {
    window.scrollTo(0, 0);

    fetch('http://localhost:5001/api/navigation/nodes')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.nodes && d.nodes.length > 0) {
          setNodes(prevNodes => {
            const map = new Map(prevNodes.map(n => [n.node_code, n]));
            return d.nodes.map(n => ({
              ...map.get(n.node_code),
              ...n,
              x: Number(n.x ?? n.x_coord ?? map.get(n.node_code)?.x ?? 500),
              y: Number(n.y ?? n.y_coord ?? map.get(n.node_code)?.y ?? 500),
              photo: n.photo || n.photo_url || map.get(n.node_code)?.photo || '/static/images/placeholder_node.jpg',
              isStaircase: n.category === 'Staircase' || (n.node_code && n.node_code.includes('STEPS'))
            }));
          });
        }
      })
      .catch(() => {});

    fetch('http://localhost:5001/api/navigation/calibration')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.settings) {
          setCalibration(d.settings);
        }
      })
      .catch(() => {});
  }, []);

  // Update activeFloor if initialFloor changes
  useEffect(() => {
    if (initialFloor && (initialFloor === 'Ground Floor' || initialFloor === '1st Floor')) {
      setActiveFloor(initialFloor);
    }
  }, [initialFloor]);

  // Nodes on currently selected floor
  const currentFloorNodes = useMemo(() => {
    return nodes.filter(n => n.floor === activeFloor);
  }, [nodes, activeFloor]);

  // Source & Destination resolution
  const sourceNode = useMemo(() => {
    return nodes.find(n => n.node_code === sourceId || n.id === Number(sourceId));
  }, [nodes, sourceId]);

  const destNode = useMemo(() => {
    return nodes.find(n => n.node_code === destinationId || n.id === Number(destinationId));
  }, [nodes, destinationId]);

  // Multi-floor route detection
  const isMultiFloorRoute = Boolean(sourceNode && destNode && sourceNode.floor !== destNode.floor);

  // Nearest staircase finder for multi-floor transition
  const nearestStaircase = useMemo(() => {
    if (!isMultiFloorRoute || !sourceNode) return null;
    const floorStairs = nodes.filter(n => n.floor === sourceNode.floor && n.isStaircase);
    if (floorStairs.length === 0) return null;
    return floorStairs.reduce((closest, stair) => {
      const d = Math.hypot(stair.x - sourceNode.x, stair.y - sourceNode.y);
      return d < closest.dist ? { node: stair, dist: d } : closest;
    }, { node: floorStairs[0], dist: 999999 }).node;
  }, [isMultiFloorRoute, sourceNode, nodes]);

  // Destination floor staircase partner
  const destFloorStaircase = useMemo(() => {
    if (!isMultiFloorRoute || !nearestStaircase || !destNode) return null;
    return nodes.find(n => n.floor === destNode.floor && n.isStaircase && Math.hypot(n.x - nearestStaircase.x, n.y - nearestStaircase.y) < 60) || null;
  }, [isMultiFloorRoute, nearestStaircase, destNode, nodes]);

  // Filtered search list
  const filteredLocations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return nodes.filter(loc => {
      const matchSearch = !q || loc.name.toLowerCase().includes(q) || loc.category.toLowerCase().includes(q) || (loc.description && loc.description.toLowerCase().includes(q));
      const matchCategory = !categoryFilter || loc.category === categoryFilter;
      const matchFloor = loc.floor === activeFloor;
      return matchSearch && matchCategory && matchFloor;
    });
  }, [nodes, searchQuery, categoryFilter, activeFloor]);

  // Calculate distance & time
  const routeMetrics = useMemo(() => {
    if (!sourceNode || !destNode) return null;
    const dx = Math.abs(destNode.x - sourceNode.x);
    const dy = Math.abs(destNode.y - sourceNode.y);
    const scale = calibration.scale_meters_per_px || 0.25;
    const speed = calibration.walking_speed_mps || 1.2;
    const stairSec = calibration.staircase_climb_seconds || 25;

    let totalM = Math.round(Math.hypot(dx, dy) * scale);
    if (isMultiFloorRoute) totalM += 20; // vertical stairs distance
    if (totalM < 15) totalM = 15;

    let totalSec = Math.round(totalM / speed);
    if (isMultiFloorRoute) totalSec += stairSec;
    const mins = (totalSec / 60).toFixed(1);

    return {
      distanceMeters: totalM,
      distanceText: `${totalM} meters`,
      walkingTimeMinutes: mins,
      timeText: `${mins} min walk`,
      stepsCount: Math.round(totalM * 1.35)
    };
  }, [sourceNode, destNode, isMultiFloorRoute, calibration]);

  // Route waypoint coordinates generator
  const activeRoutePolyline = useMemo(() => {
    if (!sourceNode || !destNode) return '';
    if (!isMultiFloorRoute) {
      if (sourceNode.floor !== activeFloor) return '';
      // Route on same floor: Route along corridor grid
      const midY = (sourceNode.y + destNode.y) / 2;
      return `${sourceNode.x},${sourceNode.y} ${sourceNode.x},${midY} ${destNode.x},${midY} ${destNode.x},${destNode.y}`;
    } else {
      // Multi floor route:
      if (activeFloor === sourceNode.floor && nearestStaircase) {
        const midY = (sourceNode.y + nearestStaircase.y) / 2;
        return `${sourceNode.x},${sourceNode.y} ${sourceNode.x},${midY} ${nearestStaircase.x},${midY} ${nearestStaircase.x},${nearestStaircase.y}`;
      } else if (activeFloor === destNode.floor && destFloorStaircase) {
        const midY = (destFloorStaircase.y + destNode.y) / 2;
        return `${destFloorStaircase.x},${destFloorStaircase.y} ${destFloorStaircase.x},${midY} ${destNode.x},${midY} ${destNode.x},${destNode.y}`;
      }
    }
    return '';
  }, [sourceNode, destNode, isMultiFloorRoute, activeFloor, nearestStaircase, destFloorStaircase]);

  // Handler: When user clicks on ANY position on the blueprint map!
  const handlePositionClick = (location) => {
    if (adminEditMode && isMainAdmin) {
      setEditingNode(location);
      return;
    }
    // Automatically show photo and details immediately!
    setSelectedLocation(location);
    setDestinationId(location.node_code);
    if (location.floor !== activeFloor) {
      setActiveFloor(location.floor);
    }
  };

  // Admin: Save edited node
  const handleSaveNodeEdit = async (e) => {
    e.preventDefault();
    if (!editingNode) return;
    const token = localStorage.getItem('campus360_token');

    try {
      const res = await fetch(`http://localhost:5001/api/navigation/nodes/${editingNode.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingNode)
      });
      const data = await res.json();
      if (data.success) {
        setNodes(prev => prev.map(n => n.id === editingNode.id ? { ...editingNode } : n));
        if (selectedLocation?.id === editingNode.id) setSelectedLocation({ ...editingNode });
        setAdminStatusMessage(`Saved changes for ${editingNode.name}`);
        setEditingNode(null);
        setTimeout(() => setAdminStatusMessage(''), 4000);
      } else {
        alert(data.message || 'Failed to update location.');
      }
    } catch {
      setNodes(prev => prev.map(n => n.id === editingNode.id ? { ...editingNode } : n));
      if (selectedLocation?.id === editingNode.id) setSelectedLocation({ ...editingNode });
      setAdminStatusMessage(`Updated ${editingNode.name} in active session.`);
      setEditingNode(null);
      setTimeout(() => setAdminStatusMessage(''), 4000);
    }
  };

  // Admin: Upload Photo for node
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !editingNode) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      const token = localStorage.getItem('campus360_token');
      try {
        const res = await fetch('http://localhost:5001/api/navigation/upload-photo', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            imageBase64: base64,
            nodeId: editingNode.id,
            fileName: file.name
          })
        });
        const d = await res.json();
        if (d.success && d.photoUrl) {
          setEditingNode(prev => ({ ...prev, photo: d.photoUrl }));
          setNodes(prev => prev.map(n => n.id === editingNode.id ? { ...n, photo: d.photoUrl } : n));
          if (selectedLocation?.id === editingNode.id) setSelectedLocation(prev => ({ ...prev, photo: d.photoUrl }));
        } else {
          setEditingNode(prev => ({ ...prev, photo: base64 }));
        }
      } catch {
        setEditingNode(prev => ({ ...prev, photo: base64 }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Admin: Save Distance & Speed Calibration
  const handleSaveCalibration = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('campus360_token');
    try {
      const res = await fetch('http://localhost:5001/api/navigation/calibration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(calibration)
      });
      const data = await res.json();
      if (data.success) {
        setAdminStatusMessage('Distance measuring details calibrated & persisted successfully.');
        setShowCalibrationModal(false);
        setTimeout(() => setAdminStatusMessage(''), 4000);
      }
    } catch {
      setShowCalibrationModal(false);
      setAdminStatusMessage('Calibration saved for active session.');
      setTimeout(() => setAdminStatusMessage(''), 4000);
    }
  };

  // Reset to default
  const handleResetActivePath = () => {
    setSourceId('GF_ENTRANCE_CE');
    setDestinationId('GF_KABADDI_GROUND');
    setSelectedLocation(nodes.find(n => n.node_code === 'GF_KABADDI_GROUND') || nodes[0]);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  return (
    <div
      className="min-h-full px-3 py-5 text-slate-100 sm:px-6"
      style={{
        background: 'radial-gradient(ellipse at top right, rgba(16, 185, 129, 0.15), transparent 45%), linear-gradient(145deg, #0f1329, #181d3d 55%, #0e1124)'
      }}
    >
      <div className="mx-auto max-w-[1580px]">
        {/* Header Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-[#161c3d] px-3 py-2 text-xs font-bold text-emerald-300 shadow hover:bg-emerald-500/10 transition"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            )}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
                <Compass className="h-3.5 w-3.5" />
                Module 1: Campus Navigation
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl mt-1">
                GEC Hassan Indoor Blueprint &amp; Photo Navigator
              </h1>
            </div>
          </div>

          {/* Role Status & Admin Mode Switch */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isMainAdmin ? (
              <div className="flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 shadow">
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <span>Main Admin Control</span>
                <button
                  type="button"
                  onClick={() => setAdminEditMode(prev => !prev)}
                  className={`ml-2 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                    adminEditMode
                      ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                      : 'border border-amber-400/50 bg-[#1c2242] text-amber-200 hover:bg-amber-500/20'
                  }`}
                >
                  <Edit3 className="mr-1 inline h-3 w-3" />
                  {adminEditMode ? 'Edit & Calibration ON' : 'Turn ON Edit Mode'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCalibrationModal(true)}
                  className="rounded-lg border border-amber-400/40 bg-[#1a203f] px-2.5 py-1 text-[11px] font-extrabold text-amber-200 hover:bg-amber-500/20"
                >
                  <Sliders className="mr-1 inline h-3 w-3" />
                  Calibrate Distance
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-[#161c3d] px-3 py-1.5 text-xs font-semibold text-emerald-200/90">
                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                <span>Click Any Room / Spot on Map to View Its Real Photo</span>
              </div>
            )}
          </div>
        </div>

        {/* Admin Flash Notification */}
        {adminStatusMessage && (
          <div className="mb-3 rounded-xl border border-emerald-400/50 bg-emerald-500/15 p-2.5 text-xs font-bold text-emerald-200 shadow flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {adminStatusMessage}
            </span>
            <button onClick={() => setAdminStatusMessage('')} className="text-emerald-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Floor Selection Bar (2 Parts Separately: Ground Floor & 1st Floor) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-[#151a3b]/95 p-3 shadow-lg">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Active Floor Map:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveFloor('Ground Floor')}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                  activeFloor === 'Ground Floor'
                    ? 'border-2 border-emerald-400 bg-emerald-500 text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.45)]'
                    : 'border border-emerald-400/20 bg-[#1c224a] text-slate-300 hover:bg-emerald-500/10'
                }`}
              >
                🏢 Ground Floor Blueprint
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  activeFloor === 'Ground Floor' ? 'bg-slate-950 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  100-Series, Labs &amp; Courtyard
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFloor('1st Floor')}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                  activeFloor === '1st Floor'
                    ? 'border-2 border-emerald-400 bg-emerald-500 text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.45)]'
                    : 'border border-emerald-400/20 bg-[#1c224a] text-slate-300 hover:bg-emerald-500/10'
                }`}
              >
                🏢 1st Floor Blueprint
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  activeFloor === '1st Floor' ? 'bg-slate-950 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  200-Series &amp; Departments
                </span>
              </button>
            </div>
          </div>

          {/* Color Encoding Legend (User Specified: Green Corridor, Red Double Circle Steps, Yellow Highlight) */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-5 rounded bg-emerald-500 shadow-[0_0_8px_#10b981]" />
              <strong className="text-emerald-400">Green Lines:</strong> Walkable Corridors
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-red-500 bg-red-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
              </span>
              <strong className="text-red-400">Red Double Circle:</strong> Steps / Staircases
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-yellow-400 shadow-[0_0_8px_#facc15]" />
              <strong className="text-yellow-300">Yellow:</strong> Selected Room / Target (Click to view photo)
            </span>
          </div>
        </div>

        {/* Multi-floor transition banner */}
        {isMultiFloorRoute && (
          <div className="mb-3 rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-xs text-amber-200 shadow flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>Multi-Floor Route:</strong> Start at <strong>{sourceNode?.name}</strong> ({sourceNode?.floor}) &rarr; Follow green corridors to <strong>{nearestStaircase?.name}</strong> (Red Double Circle) &rarr; Take stairs to {destNode?.floor} &rarr; Arrive at <strong>{destNode?.name}</strong> (Yellow).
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

        {/* Main Grid: Left Controls, Center Map, Right Live Photo Inspector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)_320px]">
          {/* Column 1: Search & Route Controls */}
          <aside className="space-y-3">
            {/* Route Planning Card */}
            <section className="rounded-2xl border border-emerald-500/30 bg-[#161c3d]/95 p-3.5 shadow-lg">
              <h2 className="mb-2 flex items-center gap-2 text-sm font-extrabold text-white">
                <Navigation className="h-4 w-4 text-emerald-400" />
                Find Walking Route
              </h2>

              <label className="mb-1 block text-[11px] font-bold text-slate-300" htmlFor="route-start">
                Starting Point (Source)
              </label>
              <select
                id="route-start"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="mb-2.5 w-full rounded-lg border border-slate-700 bg-[#212850] px-2.5 py-2 text-xs text-white outline-none focus:border-emerald-400"
              >
                <optgroup label="Ground Floor Locations">
                  {nodes.filter(n => n.floor === 'Ground Floor').map(n => (
                    <option key={n.node_code} value={n.node_code}>{n.name} ({n.category})</option>
                  ))}
                </optgroup>
                <optgroup label="1st Floor Locations">
                  {nodes.filter(n => n.floor === '1st Floor').map(n => (
                    <option key={n.node_code} value={n.node_code}>{n.name} ({n.category})</option>
                  ))}
                </optgroup>
              </select>

              <label className="mb-1 block text-[11px] font-bold text-slate-300" htmlFor="route-dest">
                Destination (Highlighted in Yellow)
              </label>
              <select
                id="route-dest"
                value={destinationId}
                onChange={(e) => {
                  setDestinationId(e.target.value);
                  const target = nodes.find(n => n.node_code === e.target.value);
                  if (target) {
                    setSelectedLocation(target);
                    if (target.floor !== activeFloor) setActiveFloor(target.floor);
                  }
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#212850] px-2.5 py-2 text-xs text-white outline-none focus:border-emerald-400"
              >
                <option value="">Select a Destination...</option>
                <optgroup label="Ground Floor Locations">
                  {nodes.filter(n => n.floor === 'Ground Floor').map(n => (
                    <option key={n.node_code} value={n.node_code}>{n.name} ({n.category})</option>
                  ))}
                </optgroup>
                <optgroup label="1st Floor Locations">
                  {nodes.filter(n => n.floor === '1st Floor').map(n => (
                    <option key={n.node_code} value={n.node_code}>{n.name} ({n.category})</option>
                  ))}
                </optgroup>
              </select>

              {/* Distance & Walking Time Card */}
              {routeMetrics && (
                <div className="mt-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <Footprints className="h-4 w-4 text-emerald-400" />
                      {routeMetrics.distanceText}
                    </span>
                    <span>~{routeMetrics.timeText}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">
                    Paced at {calibration.walking_speed_mps || 1.2} m/s • Approx. {routeMetrics.stepsCount} steps
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleResetActivePath}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#1c2242] py-2 text-xs font-semibold text-slate-300 hover:bg-[#252c54] transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Route to Entrance
              </button>
            </section>

            {/* Location Search & Directory */}
            <section className="rounded-2xl border border-emerald-500/30 bg-[#161c3d]/95 p-3.5 shadow-lg">
              <h2 className="mb-2 flex items-center justify-between text-sm font-extrabold text-white">
                <span className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-emerald-400" />
                  {activeFloor} Directory
                </span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {filteredLocations.length} locations
                </span>
              </h2>

              <div className="mb-2 flex items-center rounded-lg border border-slate-700 bg-[#212850] px-2.5 py-1.5">
                <Search className="mr-2 h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 101, Lab, Entrance, HOD..."
                  className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 outline-none"
                />
              </div>

              {/* Scrollable list */}
              <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
                {filteredLocations.map(loc => {
                  const isDest = loc.node_code === destinationId;
                  const isSelected = loc.node_code === selectedLocation?.node_code;
                  return (
                    <button
                      key={loc.node_code}
                      type="button"
                      onClick={() => handlePositionClick(loc)}
                      className={`w-full rounded-xl border p-2 text-left transition cursor-pointer ${
                        isSelected || isDest
                          ? 'border-yellow-400 bg-yellow-400/20 shadow-[0_0_12px_rgba(250,204,21,0.3)]'
                          : 'border-slate-800 bg-[#1c2242] hover:border-emerald-500/40 hover:bg-emerald-500/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className={`text-xs font-bold leading-tight ${isSelected || isDest ? 'text-yellow-300' : 'text-white'}`}>
                          {loc.name}
                        </span>
                        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                          loc.isStaircase ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {loc.category}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{loc.corridor || loc.floor}</span>
                        {(isSelected || isDest) && <span className="font-bold text-yellow-300">● Clicked / Showing Photo</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </aside>

          {/* Column 2: Blueprint SVG Interactive Map */}
          <div className="space-y-3">
            <div className={`relative rounded-2xl border border-emerald-500/30 bg-[#0f1227] p-2 shadow-2xl ${
              isFullscreen ? 'fixed inset-3 z-50 bg-[#0c0f20]' : ''
            }`}>
              {/* Top Viewport Controls */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-white">
                    Blueprint View: <span className="text-emerald-400">{activeFloor}</span>
                  </span>
                  {selectedLocation && (
                    <span className="rounded-full bg-yellow-400/20 border border-yellow-400/50 px-2.5 py-0.5 text-[11px] font-bold text-yellow-300 animate-pulse">
                      🟡 Selected: {selectedLocation.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.min(z + 0.15, 2.0))}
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

              {/* Map Legend Banner */}
              <div className="mb-2 flex flex-wrap items-center gap-3 rounded-lg bg-[#141933] border border-slate-700/60 px-3 py-1.5 text-xs text-slate-300">
                <span className="font-extrabold text-white text-[11px] uppercase tracking-wider">Map Legend:</span>
                <span className="flex items-center gap-1.5 font-bold text-red-400">
                  <span className="inline-flex h-4 w-4 rounded-full border-2 border-red-500 bg-red-500/20 items-center justify-center text-[9px] text-white">◎</span>
                  <span>Steps / Stairs (Double Circle)</span>
                </span>
                <span className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <span className="inline-block h-2.5 w-5 rounded bg-emerald-500"></span>
                  <span>Green Corridors</span>
                </span>
                <span className="flex items-center gap-1.5 font-bold text-yellow-400">
                  <span className="inline-block h-3.5 w-4 rounded border border-yellow-400 bg-yellow-400/30"></span>
                  <span>Selected / Destination (Photo View)</span>
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-slate-400">
                  <span className="inline-block h-3.5 w-4 rounded border border-blue-500/40 bg-[#181f3d]"></span>
                  <span>Classrooms &amp; Labs</span>
                </span>
              </div>

              {/* Map SVG Container */}
              <div
                className={`relative overflow-hidden rounded-xl border border-slate-800 bg-[#0b0e1e] ${
                  isFullscreen ? 'h-[calc(100%-48px)]' : 'h-[580px] sm:h-[650px]'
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
                  if (e.deltaY < 0) setZoom(z => Math.min(z + 0.08, 2.0));
                  else setZoom(z => Math.max(z - 0.08, 0.7));
                }}
              >
                <svg
                  viewBox="0 0 1100 900"
                  className="h-full w-full select-none cursor-grab active:cursor-grabbing"
                >
                  <defs>
                    {/* Glowing green filter for walkways */}
                    <filter id="greenGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Glowing yellow filter for destination */}
                    <filter id="yellowGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Pattern for floor grid texture */}
                    <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#161b36" strokeWidth="0.8" />
                    </pattern>
                  </defs>

                  <g transform={`translate(${pan.x + (1100 * (1 - zoom)) / 2}, ${pan.y + (900 * (1 - zoom)) / 2}) scale(${zoom})`}>
                    {/* Background Canvas */}
                    <rect width="1100" height="900" fill="#0b0e1e" />
                    <rect width="1100" height="900" fill="url(#gridPattern)" />

                    {/* Outer Campus Building Envelope matching Blueprint */}
                    <rect
                      x="40"
                      y="80"
                      width="1020"
                      height="790"
                      rx="16"
                      fill="#121630"
                      stroke="#222b54"
                      strokeWidth="3"
                    />

                    {/* Courtyard Watermarks */}
                    <g fill="#1e293b" opacity="0.4" fontSize="12" fontWeight="900" letterSpacing="3" textAnchor="middle">
                      <text x="540" y="540">CENTRAL COURTYARD</text>
                      <text x="540" y="360">LIGHTWELL / QUADRANGLE</text>
                    </g>

                    {/* ==================================================== */}
                    {/* GREEN WALKABLE CORRIDORS (Hand-Drawn Blueprint Grid) */}
                    {/* ==================================================== */}
                    <g className="corridors-layer" filter="url(#greenGlow)">
                      {/* Corridor 1 (Bottom Hallway - Main Entrance) */}
                      <rect x="80" y="748" width="900" height="24" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* Corridor 2 (Academic Hallway - 101/102 & Labs) */}
                      <rect x="200" y="608" width="680" height="24" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* Corridor 3 (Central Cross Hallway - 103/104/105) */}
                      <rect x="200" y="448" width="680" height="24" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* North Corridor (Top Hallway - Library & 106-109) */}
                      <rect x="120" y="248" width="880" height="24" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* West Vertical Spine (Left Hallway from Corridor 1 to North Corridor) */}
                      <rect x="248" y="248" width="24" height="524" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* East Vertical Spine (Right Hallway from Corridor 1 to North Corridor) */}
                      <rect x="808" y="248" width="24" height="524" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* Two Central Vertical Corridors (from Corridor 3 up to North Corridor) */}
                      {/* Left Central Vertical Corridor (corridor * in drawing) */}
                      <rect x="408" y="248" width="24" height="224" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />

                      {/* Right Central Vertical Corridor (corridor * in drawing) */}
                      <rect x="648" y="248" width="24" height="224" rx="5" fill="#064e3b" stroke="#10b981" strokeWidth="2" opacity="0.9" />
                    </g>

                    {/* Corridor Green Center Walking Lines */}
                    <g className="corridor-center-lines" stroke="#34d399" strokeWidth="2" strokeDasharray="6 6">
                      <line x1="90" y1="760" x2="970" y2="760" />
                      <line x1="210" y1="620" x2="870" y2="620" />
                      <line x1="210" y1="460" x2="870" y2="460" />
                      <line x1="130" y1="260" x2="990" y2="260" />
                      <line x1="260" y1="260" x2="260" y2="760" />
                      <line x1="820" y1="260" x2="820" y2="760" />
                      <line x1="420" y1="260" x2="420" y2="460" />
                      <line x1="660" y1="260" x2="660" y2="460" />
                    </g>

                    {/* Corridor Text Labels matching blueprint handwriting */}
                    <g fill="#10b981" fontSize="10.5" fontWeight="900" letterSpacing="2" textAnchor="middle" opacity="0.95">
                      <text x="500" y="756">CORRIDOR 1 (MAIN ENTRANCE)</text>
                      <text x="540" y="616">CORRIDOR 2 (ACADEMIC HALLWAY)</text>
                      <text x="540" y="456">CORRIDOR 3 (CENTRAL HALLWAY)</text>
                      <text x="540" y="256">NORTH CORRIDOR (LIBRARY &amp; HALLWAY)</text>
                      <text x="420" y="365" transform="rotate(-90 420 365)">CORRIDOR *</text>
                      <text x="660" y="365" transform="rotate(-90 660 365)">CORRIDOR *</text>
                    </g>

                    {/* Active Navigation Route (Polyline in Vibrant Green & Animated) */}
                    {activeRoutePolyline && (
                      <g className="navigation-active-route">
                        <polyline
                          points={activeRoutePolyline}
                          fill="none"
                          stroke="#064e3b"
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.9"
                        />
                        <polyline
                          points={activeRoutePolyline}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="10 8"
                          className="animate-pulse"
                        />
                      </g>
                    )}

                    {/* ==================================================== */}
                    {/* ROOMS & BLOCKS LAYER (Conforming to Blueprint)       */}
                    {/* ==================================================== */}
                    <g className="rooms-layer">
                      {currentFloorNodes.filter(n => !n.isStaircase).map(room => {
                        const isDest = room.node_code === destinationId;
                        const isSrc = room.node_code === sourceId;
                        const isSelected = room.node_code === selectedLocation?.node_code;
                        const isHighlighted = isDest || isSelected;
                        const isKabaddi = room.node_code === 'GF_KABADDI_GROUND';
                        const w = room.width || 80;
                        const h = room.height || 45;
                        const rx = room.x - w / 2;
                        const ry = room.y - h / 2;

                        return (
                          <g
                            key={room.node_code}
                            tabIndex="0"
                            role="button"
                            aria-label={`Click to view photo of ${room.name}`}
                            onClick={() => handlePositionClick(room)}
                            className="cursor-pointer transition-all duration-200"
                          >
                            {/* Room Rect: Yellow if Highlighted/Dest, Green if Source, Blue/Slate otherwise */}
                            <rect
                              x={rx}
                              y={ry}
                              width={w}
                              height={h}
                              rx="8"
                              fill={
                                isKabaddi
                                  ? isHighlighted ? '#713f12' : '#23331b'
                                  : isHighlighted
                                  ? '#713f12'
                                  : isSrc
                                  ? '#064e3b'
                                  : '#181f3d'
                              }
                              stroke={
                                isHighlighted
                                  ? '#facc15'
                                  : isKabaddi
                                  ? '#84cc16'
                                  : isSrc
                                  ? '#34d399'
                                  : '#33416e'
                              }
                              strokeWidth={isHighlighted ? 3.5 : isSrc ? 2.5 : 1.5}
                              filter={isHighlighted ? 'url(#yellowGlow)' : undefined}
                              opacity={isHighlighted ? 1 : 0.95}
                            />

                            {/* Destination Yellow Glow Outer Ring */}
                            {isHighlighted && (
                              <rect
                                x={rx - 4}
                                y={ry - 4}
                                width={w + 8}
                                height={h + 8}
                                rx="12"
                                fill="none"
                                stroke="#facc15"
                                strokeWidth="2"
                                strokeDasharray="6 4"
                                className="animate-spin-slow"
                              />
                            )}

                            {/* Real Photo Thumbnail Indicator (Camera Icon) */}
                            {room.photo && (
                              <circle
                                cx={rx + 10}
                                cy={ry + 10}
                                r="5.5"
                                fill={isHighlighted ? '#facc15' : '#10b981'}
                              />
                            )}

                            {/* Room Label Text */}
                            <text
                              x={room.x}
                              y={room.y - 2}
                              textAnchor="middle"
                              fill={isHighlighted ? '#fef08a' : '#ffffff'}
                              fontSize={w < 90 ? '9.5' : '10.5'}
                              fontWeight="700"
                              pointerEvents="none"
                            >
                              {room.name.length > 20 ? room.name.slice(0, 18) + '…' : room.name}
                            </text>
                            <text
                              x={room.x}
                              y={room.y + 11}
                              textAnchor="middle"
                              fill={isHighlighted ? '#fde047' : '#94a3b8'}
                              fontSize="8"
                              fontWeight="600"
                              pointerEvents="none"
                            >
                              {room.category}
                            </text>

                            {/* Edit Icon pill if in Admin Edit Mode */}
                            {adminEditMode && isMainAdmin && (
                              <circle
                                cx={rx + w - 8}
                                cy={ry + 8}
                                r="6"
                                fill="#f59e0b"
                                stroke="#ffffff"
                                strokeWidth="1"
                              />
                            )}
                          </g>
                        );
                      })}
                    </g>

                    {/* ==================================================== */}
                    {/* RED DOUBLE CIRCLE SHAPE STEPS (User Requirement)     */}
                    {/* ==================================================== */}
                    <g className="staircases-layer">
                      {currentFloorNodes.filter(n => n.isStaircase).map(stair => {
                        const isDest = stair.node_code === destinationId;
                        const isSelected = stair.node_code === selectedLocation?.node_code;
                        const isHighlighted = isDest || isSelected;
                        const isTransitionStair = nearestStaircase?.node_code === stair.node_code;

                        return (
                          <g
                            key={stair.node_code}
                            tabIndex="0"
                            role="button"
                            aria-label={`Staircase: ${stair.name}. Click to view photo`}
                            onClick={() => handlePositionClick(stair)}
                            className="cursor-pointer group"
                          >
                            {/* Outer Red Ring (Double Circle Outer) */}
                            <circle
                              cx={stair.x}
                              cy={stair.y}
                              r={isHighlighted ? 18 : 15}
                              fill={isHighlighted ? 'rgba(250, 204, 21, 0.25)' : 'rgba(239, 68, 68, 0.2)'}
                              stroke={isHighlighted ? '#facc15' : '#ef4444'}
                              strokeWidth={isHighlighted ? 3.5 : 2.8}
                            />
                            {/* Inner Red Concentric Circle (Double Circle Inner) */}
                            <circle
                              cx={stair.x}
                              cy={stair.y}
                              r={isHighlighted ? 10 : 8}
                              fill={isHighlighted ? '#eab308' : 'rgba(220, 38, 38, 0.85)'}
                              stroke={isHighlighted ? '#ca8a04' : '#b91c1c'}
                              strokeWidth="2"
                            />
                            {/* Center White Pivot Dot */}
                            <circle
                              cx={stair.x}
                              cy={stair.y}
                              r="3"
                              fill="#ffffff"
                            />

                            {/* Crisp Steps Badge Pill */}
                            <g transform={`translate(${stair.x}, ${stair.y + 22})`}>
                              <rect
                                x="-24"
                                y="-8"
                                width="48"
                                height="16"
                                rx="4"
                                fill="rgba(15, 23, 42, 0.95)"
                                stroke={isHighlighted ? '#facc15' : '#ef4444'}
                                strokeWidth="1.2"
                              />
                              <text
                                x="0"
                                y="3.5"
                                textAnchor="middle"
                                fill={isHighlighted ? '#fef08a' : '#fca5a5'}
                                fontSize="8.5"
                                fontWeight="900"
                                letterSpacing="0.5"
                              >
                                STEPS ◎
                              </text>
                            </g>

                            {/* Staircase Pulse Animation if active waypoint */}
                            {(isTransitionStair || isHighlighted) && (
                              <circle
                                cx={stair.x}
                                cy={stair.y}
                                r="22"
                                fill="none"
                                stroke={isHighlighted ? '#facc15' : '#ef4444'}
                                strokeWidth="2"
                                strokeDasharray="4 4"
                                className="animate-ping"
                              />
                            )}
                          </g>
                        );
                      })}
                    </g>

                    {/* Source Point Marker (Green Pin) */}
                    {sourceNode && sourceNode.floor === activeFloor && (
                      <g transform={`translate(${sourceNode.x}, ${sourceNode.y})`}>
                        <circle r="16" fill="rgba(16, 185, 129, 0.3)" stroke="#10b981" strokeWidth="2" />
                        <circle r="6" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                        <rect x="-30" y="-32" width="60" height="18" rx="4" fill="#047857" stroke="#34d399" strokeWidth="1" />
                        <text x="0" y="-20" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">START</text>
                      </g>
                    )}

                    {/* Destination Point Marker (Vibrant Yellow Pin - User Requirement 3) */}
                    {destNode && destNode.floor === activeFloor && (
                      <g transform={`translate(${destNode.x}, ${destNode.y})`}>
                        <circle r="20" fill="rgba(250, 204, 21, 0.3)" stroke="#facc15" strokeWidth="2.5" className="animate-pulse" />
                        <circle r="8" fill="#facc15" stroke="#713f12" strokeWidth="2" />
                        <rect x="-42" y="-34" width="84" height="20" rx="5" fill="#ca8a04" stroke="#fde047" strokeWidth="1.5" />
                        <text x="0" y="-21" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="900">TARGET</text>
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

          {/* Column 3: Live Photo & Details Inspector (User requirement: "when they click on that position photos will be shown to user") */}
          <aside className="space-y-3">
            <section className="rounded-2xl border-2 border-yellow-400/60 bg-[#161c3d]/95 p-3.5 shadow-2xl">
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
                      <span className="shrink-0 rounded bg-emerald-500/80 px-1.5 py-0.5 text-[9px]">Verified</span>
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
                      {selectedLocation.description || 'College campus indoor location matching hand-drawn architecture blueprint.'}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
                      <MapPin className="h-3 w-3 text-emerald-400" />
                      <span>{selectedLocation.floor} • {selectedLocation.corridor || 'Main Wing'}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3 flex flex-col gap-2 pt-2 border-t border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => setDestinationId(selectedLocation.node_code)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 py-2 text-xs font-black text-slate-950 hover:bg-yellow-300 transition"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Set as Destination (Yellow Highlight)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceId(selectedLocation.node_code)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-[#1b2247] py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/15 transition"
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
                        Admin: Change Photo / Info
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

            {/* Turn-by-Turn walking summary */}
            {sourceNode && destNode && (
              <section className="rounded-2xl border border-emerald-500/30 bg-[#161c3d]/95 p-3.5 shadow-lg">
                <h4 className="mb-2 text-xs font-black text-white flex items-center gap-1.5">
                  <Navigation className="h-3.5 w-3.5 text-emerald-400" />
                  Route Summary
                </h4>
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">From:</span>
                    <strong className="text-white">{sourceNode.name}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">To:</span>
                    <strong className="text-yellow-300">{destNode.name}</strong>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-700/60 pt-1 font-bold text-emerald-300">
                    <span>Walking Distance:</span>
                    <span>{routeMetrics?.distanceText}</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-emerald-300">
                    <span>Estimated Walk:</span>
                    <span>~{routeMetrics?.timeText}</span>
                  </div>
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>

      {/* ================================================================= */}
      {/* PHOTO STREET VIEW FULLSCREEN LIGHTBOX                             */}
      {/* ================================================================= */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-emerald-400/40 bg-[#121630] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative h-80 sm:h-96 w-full bg-slate-950 flex items-center justify-center">
              <img
                src={activePhoto.photo || '/static/images/placeholder_node.jpg'}
                alt={activePhoto.name}
                className="h-full w-full object-contain bg-black"
                onError={(e) => {
                  e.currentTarget.src = '/static/images/placeholder_node.jpg';
                }}
              />
              <div className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur-sm">
                Street View Photo Waypoint
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-0.5 text-xs font-extrabold text-emerald-300 uppercase">
                  {activePhoto.category}
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {activePhoto.building} • {activePhoto.floor}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-black text-white">{activePhoto.name}</h2>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {activePhoto.description || 'Verified campus indoor location matching hand-drawn architecture blueprint.'}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-700/60 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setDestinationId(activePhoto.node_code);
                    setSelectedLocation(activePhoto);
                    setActivePhoto(null);
                  }}
                  className="rounded-xl bg-yellow-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-yellow-300 transition"
                >
                  Set as Destination (Highlight Yellow)
                </button>
                {isMainAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNode(activePhoto);
                      setActivePhoto(null);
                    }}
                    className="rounded-xl border border-amber-400/50 bg-[#1c224a] px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                  >
                    <Edit3 className="mr-1 inline h-3.5 w-3.5" />
                    Admin: Edit Photo &amp; Info
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MAIN ADMIN: NODE EDIT & PHOTO UPLOAD MODAL                         */}
      {/* ================================================================= */}
      {editingNode && isMainAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setEditingNode(null)}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/60 bg-[#151a3b] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-400" />
                <h3 className="text-base font-black text-white">
                  Main Admin: Edit Location &amp; Photo
                </h3>
              </div>
              <button
                onClick={() => setEditingNode(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNodeEdit} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300">Room / Location Name *</label>
                <input
                  type="text"
                  required
                  value={editingNode.name || ''}
                  onChange={(e) => setEditingNode({ ...editingNode, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300">Category *</label>
                  <select
                    value={editingNode.category || 'Classroom'}
                    onChange={(e) => setEditingNode({ ...editingNode, category: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                  >
                    <option value="Classroom">Classroom</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Office">Office</option>
                    <option value="Executive Office">Executive Office</option>
                    <option value="HOD Chamber">HOD Chamber</option>
                    <option value="Staff Room">Staff Room</option>
                    <option value="Sports Ground">Sports Ground</option>
                    <option value="Library">Library</option>
                    <option value="Auditorium">Auditorium</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Restroom">Restroom</option>
                    <option value="Staircase">Staircase</option>
                    <option value="Entrance / Gate">Entrance / Gate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300">Floor *</label>
                  <select
                    value={editingNode.floor || 'Ground Floor'}
                    onChange={(e) => setEditingNode({ ...editingNode, floor: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                  >
                    <option value="Ground Floor">Ground Floor</option>
                    <option value="1st Floor">1st Floor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300">Description</label>
                <textarea
                  rows="2"
                  value={editingNode.description || ''}
                  onChange={(e) => setEditingNode({ ...editingNode, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              {/* Coordinates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300">Canvas Coordinate X</label>
                  <input
                    type="number"
                    value={editingNode.x || 0}
                    onChange={(e) => setEditingNode({ ...editingNode, x: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300">Canvas Coordinate Y</label>
                  <input
                    type="number"
                    value={editingNode.y || 0}
                    onChange={(e) => setEditingNode({ ...editingNode, y: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Photo Upload Section */}
              <div className="rounded-xl border border-slate-700 bg-[#1b2144] p-3">
                <label className="block text-[11px] font-bold text-slate-200">
                  Street View Photo Waypoint
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={editingNode.photo || '/static/images/placeholder_node.jpg'}
                    alt="Preview"
                    className="h-14 w-14 rounded-lg object-cover border border-slate-600"
                  />
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-[#242b58] px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload New Image
                    </button>
                    <input
                      type="text"
                      placeholder="Or enter image URL..."
                      value={editingNode.photo || ''}
                      onChange={(e) => setEditingNode({ ...editingNode, photo: e.target.value })}
                      className="mt-1.5 w-full rounded border border-slate-700 bg-[#212850] px-2 py-1 text-[11px] text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setEditingNode(null)}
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

      {/* ================================================================= */}
      {/* MAIN ADMIN: DISTANCE & SPEED CALIBRATION MODAL                     */}
      {/* ================================================================= */}
      {showCalibrationModal && isMainAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setShowCalibrationModal(false)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-amber-400/60 bg-[#151a3b] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-amber-400" />
                <h3 className="text-base font-black text-white">
                  Distance Measuring &amp; Speed Calibration
                </h3>
              </div>
              <button
                onClick={() => setShowCalibrationModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCalibration} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300">
                  Map Scale (Meters per Canvas Pixel Unit)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={calibration.scale_meters_per_px}
                  onChange={(e) => setCalibration({ ...calibration, scale_meters_per_px: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-slate-400">Default: 0.25 (100 SVG units = 25 meters)</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300">
                  Average Walking Speed (Meters per Second)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={calibration.walking_speed_mps}
                  onChange={(e) => setCalibration({ ...calibration, walking_speed_mps: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-slate-400">Default: 1.2 m/s (Standard campus walking pace)</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300">
                  Staircase Transition Overhead (Seconds)
                </label>
                <input
                  type="number"
                  step="1"
                  required
                  value={calibration.staircase_climb_seconds}
                  onChange={(e) => setCalibration({ ...calibration, staircase_climb_seconds: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-slate-400">Time added to climb between Ground Floor and 1st Floor (Default: 25s)</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setShowCalibrationModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition"
                >
                  Apply &amp; Persist Calibration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
