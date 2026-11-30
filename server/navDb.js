import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = path.resolve(process.cwd(), 'instance', 'smart_campus_360.db');

export function getDb() {
  return new DatabaseSync(DB_PATH);
}

// Default Blueprint Ground Floor & 1st Floor Nodes
export const DEFAULT_BLUEPRINT_NODES = [
  {
    node_code: 'GF_ENTRANCE_CE',
    name: "Entrance CE",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: "Main campus portal entrance into Corridor 1 with college signboard & garden",
    x_coord: 500,
    y_coord: 810,
    photo_url: '/images/navigation/entrance_ce.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_AIDS',
    name: "AI & DS Department",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Department',
    description: "Artificial Intelligence & Data Science department office & student desk",
    x_coord: 375,
    y_coord: 810,
    photo_url: '/images/navigation/aids_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STAFF_WEST',
    name: "CSE Staff Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "CSE Faculty and Staff chamber, Corridor 1 West Wing",
    x_coord: 260,
    y_coord: 810,
    photo_url: '/images/navigation/cse_staff_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_1',
    name: "Lab 1 (Computer Lab 1)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Ground Floor Computing & Hardware Lab 1 (ಗಣಕಯಂತ್ರ ಪ್ರಯೋಗಾಲಯ-1)",
    x_coord: 140,
    y_coord: 810,
    photo_url: '/images/navigation/computer_lab_1.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_2',
    name: "Lab 2 (Computer Lab 2)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Ground Floor Computing & Programming Lab 2",
    x_coord: 140,
    y_coord: 740,
    photo_url: '/images/navigation/computer_lab_2.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_HOD_RND',
    name: "HOD Cabin / R&D (Raghu / Staff)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Head of Department, Research & Development Staff Chamber",
    x_coord: 645,
    y_coord: 810,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_FACULTY_SIR',
    name: "Faculty Cabin (Sir)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Faculty Staff Cabin, Corridor 1 East",
    x_coord: 775,
    y_coord: 810,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_PRINCIPAL',
    name: "Principal Office (Principal Sir)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Executive Office',
    description: "Principal & Dean executive chamber",
    x_coord: 935,
    y_coord: 810,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_OFFICE',
    name: "Administrative Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "General Administrative, Accounts & Student Affairs Office",
    x_coord: 935,
    y_coord: 700,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_1',
    name: "Staircase 1 (Office Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase 1 near Principal Room & Office leading to 1st Floor",
    x_coord: 860,
    y_coord: 760,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_KABADDI_GROUND',
    name: "Kabaddi Ground / Courtyard",
    building: "Campus Courtyard",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Central outdoor sports courtyard and kabaddi ground between Corridor 1 and Corridor 2",
    x_coord: 540,
    y_coord: 690,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_101',
    name: "Room 101",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 101, Corridor 2 West Wing (101- LECTURE HALL)",
    x_coord: 100,
    y_coord: 620,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CHEM_LAB',
    name: "Chemistry Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Engineering Chemistry Practical Laboratory & Instrumentation",
    x_coord: 100,
    y_coord: 555,
    photo_url: '/images/navigation/chemistry_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_102',
    name: "Room 102",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 102, Corridor 2 (102- LECTURE HALL)",
    x_coord: 185,
    y_coord: 620,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CHEM_STAFF',
    name: "Chemistry Staff Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Chemistry Faculty and Lab Instructors Office",
    x_coord: 185,
    y_coord: 555,
    photo_url: '/images/navigation/chemistry_staff.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_2',
    name: "Staircase 2 (Corridor 2 West Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase 2 West connection between GF and 1st Floor near Computing Lab",
    x_coord: 260,
    y_coord: 620,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_3',
    name: "Staircase 3 (Corridor 2 East Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase 3 East connection between GF and 1st Floor near Seminar Hall",
    x_coord: 820,
    y_coord: 620,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_3',
    name: "Lab 3",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computing & Electronics Lab 3",
    x_coord: 930,
    y_coord: 620,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_SEMINAR',
    name: "Seminar Hall",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Auditorium',
    description: "Main Campus Seminar Hall & Presentation Auditorium",
    x_coord: 930,
    y_coord: 555,
    photo_url: '/static/images/placeholder_audi.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_4',
    name: "Staircase 4 (Corridor 3 West Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "West Staircase connecting Corridor 3 to 1st Floor",
    x_coord: 260,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_5',
    name: "Staircase 5 (Corridor 3 Center Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Center Staircase connecting Corridor 3 to 1st Floor",
    x_coord: 540,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_6',
    name: "Staircase 6 (Left Central Vertical Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase at base of Left Central Corridor to 1st Floor",
    x_coord: 420,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_7',
    name: "Staircase 7 (Right Central Vertical Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase at base of Right Central Corridor to 1st Floor",
    x_coord: 660,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GIRLS_WASH',
    name: "Girls Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Girls Restroom & Sanitation Facility, Corridor 3",
    x_coord: 195,
    y_coord: 460,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_103',
    name: "Room 103",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 103, Corridor 3 West Wing",
    x_coord: 195,
    y_coord: 400,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_MECH_SHED',
    name: "Mechanical Staff / Lab Shed",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Workshop',
    description: "Mechanical Engineering Workshop Shed & Fabrication Lab",
    x_coord: 195,
    y_coord: 340,
    photo_url: '/static/images/placeholder_workshop.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CADD_DESIGN',
    name: "CADD & Design Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Aided Design and 3D Modeling Laboratory",
    x_coord: 100,
    y_coord: 400,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GRAPHICS_LAB',
    name: "Graphics Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Engineering Graphics & Visual Simulation Lab",
    x_coord: 100,
    y_coord: 340,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_104',
    name: "Room 104",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 104, Corridor 3 East Wing",
    x_coord: 745,
    y_coord: 420,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_110',
    name: "Room 110",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 110, Corridor 3",
    x_coord: 745,
    y_coord: 360,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_105',
    name: "Room 105",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 105, Corridor 3",
    x_coord: 885,
    y_coord: 420,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_BOYS_WASH_1',
    name: "Boys Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Boys Restroom facility near Network Lab",
    x_coord: 885,
    y_coord: 465,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_COMP_NET_LAB',
    name: "Computer Network Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Networking protocols, CISCO switches and routing laboratory",
    x_coord: 890,
    y_coord: 365,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_TRAINING_ROOM',
    name: "Training Room / Placement",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Placement training and corporate interview presentation hall",
    x_coord: 995,
    y_coord: 440,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_TUTORIAL',
    name: "Tutorial Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Interactive tutorial and small group discussion chamber",
    x_coord: 995,
    y_coord: 360,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LIBRARY',
    name: "Central Library",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Library',
    description: "Central Library, digital catalog, reading area and reference archives",
    x_coord: 130,
    y_coord: 260,
    photo_url: '/static/images/placeholder_library.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_8',
    name: "Staircase 8 (North-West Library Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "North-West staircase near Central Library",
    x_coord: 260,
    y_coord: 260,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_9',
    name: "Staircase 9 (North-East Corridor Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "North-East staircase near Room 106 and Exit Gate",
    x_coord: 660,
    y_coord: 260,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_EXIT_GATE',
    name: "Exit Gate Hall",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: "East wing campus exit hallway and foyer",
    x_coord: 745,
    y_coord: 260,
    photo_url: '/static/images/placeholder_gate.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_106',
    name: "Room 106",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 106, Top Corridor East",
    x_coord: 835,
    y_coord: 260,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_108',
    name: "Room 108",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 108, North Corridor",
    x_coord: 835,
    y_coord: 180,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_107',
    name: "Room 107",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 107, North East Wing",
    x_coord: 940,
    y_coord: 260,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_109',
    name: "Room 109",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 109, Far North East Corner",
    x_coord: 940,
    y_coord: 180,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CSE_DEPT',
    name: "CSE Department Main Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Department',
    description: "Computer Science and Engineering department main office",
    x_coord: 375,
    y_coord: 810,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_FACULTY_WEST',
    name: "Faculty Staff Room (1st Floor)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Faculty Staff Room for 1st Floor departments",
    x_coord: 260,
    y_coord: 810,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CSE_LAB_1',
    name: "CSE Advanced Computing Lab 1",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Cloud Computing, AI & Machine Learning Lab",
    x_coord: 140,
    y_coord: 810,
    photo_url: '/images/navigation/computer_lab_1.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CSE_LAB_2',
    name: "CSE Software Engineering Lab 2",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Full-stack software engineering and project laboratory",
    x_coord: 140,
    y_coord: 740,
    photo_url: '/images/navigation/computer_lab_2.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_HOD_CSE',
    name: "HOD Cabin - CSE Department",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Head of Computer Science & Engineering department office",
    x_coord: 645,
    y_coord: 810,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_FACULTY_EAST',
    name: "Senior Professors Cabin",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Senior Academic Staff & Research Advisors office",
    x_coord: 775,
    y_coord: 810,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_DEAN_OFFICE',
    name: "Dean Academics Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Executive Office',
    description: "Dean of Academic Affairs executive chamber",
    x_coord: 935,
    y_coord: 810,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BOARD_ROOM',
    name: "Executive Board Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "College governing council and syndicate meeting chamber",
    x_coord: 935,
    y_coord: 700,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_1',
    name: "Staircase 1 (1st Floor Office Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 1 connection from 1st Floor down to Ground Floor",
    x_coord: 860,
    y_coord: 760,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_201',
    name: "Room 201",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 201, Corridor 2 West Wing",
    x_coord: 100,
    y_coord: 620,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_PHYSICS_LAB',
    name: "Engineering Physics Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Optics, Laser and Semiconductor Physics Laboratory",
    x_coord: 100,
    y_coord: 555,
    photo_url: '/images/navigation/chemistry_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_202',
    name: "Room 202",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 202, Corridor 2 West Wing",
    x_coord: 185,
    y_coord: 620,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_PHYSICS_STAFF',
    name: "Physics Staff Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Physics department faculty room",
    x_coord: 185,
    y_coord: 555,
    photo_url: '/images/navigation/chemistry_staff.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_2',
    name: "Staircase 2 (1st Floor West Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 2 connection from 1st Floor down to Ground Floor",
    x_coord: 260,
    y_coord: 620,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_3',
    name: "Staircase 3 (1st Floor East Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 3 connection from 1st Floor down to Ground Floor",
    x_coord: 820,
    y_coord: 620,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_EC_LAB',
    name: "VLSI & Embedded Systems Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Electronics, Microcontrollers and FPGA Design Lab",
    x_coord: 930,
    y_coord: 620,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CONFERENCE_HALL',
    name: "Academic Conference Hall",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Auditorium',
    description: "1st Floor Academic Seminar & Symposium Hall",
    x_coord: 930,
    y_coord: 555,
    photo_url: '/static/images/placeholder_audi.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_4',
    name: "Staircase 4 (1st Floor West Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 4 connection from 1st Floor down to Ground Floor",
    x_coord: 260,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_5',
    name: "Staircase 5 (1st Floor Center Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 5 connection from 1st Floor down to Ground Floor",
    x_coord: 540,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_6',
    name: "Staircase 6 (1st Floor Left Central Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 6 connection from 1st Floor down to Ground Floor",
    x_coord: 420,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_7',
    name: "Staircase 7 (1st Floor Right Central Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 7 connection from 1st Floor down to Ground Floor",
    x_coord: 660,
    y_coord: 460,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_GIRLS_WASH_2',
    name: "Girls Washroom (1st Floor)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "1st Floor Girls Restroom facility",
    x_coord: 195,
    y_coord: 460,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_203',
    name: "Room 203",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 203, Corridor 3 West Wing",
    x_coord: 195,
    y_coord: 400,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_MECH_DEPT',
    name: "Mechanical Dept Faculty Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Department',
    description: "Mechanical Engineering departmental staff room",
    x_coord: 195,
    y_coord: 340,
    photo_url: '/static/images/placeholder_workshop.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_SIMULATION_LAB',
    name: "CAD / FEA Simulation Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Finite Element Analysis and ANSYS simulation laboratory",
    x_coord: 100,
    y_coord: 400,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROBOTICS_LAB',
    name: "Robotics & Automation Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Industrial robotics, IoT and automation center",
    x_coord: 100,
    y_coord: 340,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_204',
    name: "Room 204",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 204, Corridor 3 East Wing",
    x_coord: 745,
    y_coord: 420,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_210',
    name: "Room 210",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 210, Corridor 3",
    x_coord: 745,
    y_coord: 360,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_205',
    name: "Room 205",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 205, Corridor 3",
    x_coord: 885,
    y_coord: 420,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BOYS_WASH_3',
    name: "Boys Washroom (1st Floor)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "1st Floor Boys Restroom facility",
    x_coord: 885,
    y_coord: 465,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_AI_RESEARCH_LAB',
    name: "AI & Data Intelligence Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Deep Learning, NLP and Neural Compute cluster room",
    x_coord: 890,
    y_coord: 365,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_SEMINAR_2',
    name: "Mini Seminar Hall 2",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Auditorium',
    description: "Departmental seminar and technical colloquium chamber",
    x_coord: 995,
    y_coord: 440,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_INCUBATION_CELL',
    name: "Innovation & Incubation Cell",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Startup incubator, patent filing and entrepreneurship cell",
    x_coord: 995,
    y_coord: 360,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_DIGITAL_LIBRARY',
    name: "Digital Library & E-Learning",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Library',
    description: "E-journal terminals, IEEE digital access and study booths",
    x_coord: 130,
    y_coord: 260,
    photo_url: '/static/images/placeholder_library.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_8',
    name: "Staircase 8 (1st Floor North-West Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 8 connection from 1st Floor down to Ground Floor",
    x_coord: 260,
    y_coord: 260,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_9',
    name: "Staircase 9 (1st Floor North-East Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase 9 connection from 1st Floor down to Ground Floor",
    x_coord: 660,
    y_coord: 260,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_EXIT_GATE_2',
    name: "1st Floor North Foyer",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Entrance / Gate',
    description: "North wing balcony and assembly foyer",
    x_coord: 745,
    y_coord: 260,
    photo_url: '/static/images/placeholder_gate.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_206',
    name: "Room 206",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 206, 1st Floor North East Wing",
    x_coord: 835,
    y_coord: 260,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_208',
    name: "Room 208",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 208, 1st Floor North Wing",
    x_coord: 835,
    y_coord: 180,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_207',
    name: "Room 207",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 207, 1st Floor East Wing",
    x_coord: 940,
    y_coord: 260,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_209',
    name: "Room 209",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 209, North East Corner",
    x_coord: 940,
    y_coord: 180,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  }
];

export function initNavDb() {
  const db = getDb();
  try {
    // 1. Ensure calibration table exists
    db.prepare(`
      CREATE TABLE IF NOT EXISTS navigation_calibration (
        key TEXT PRIMARY KEY,
        value TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run();

    // Default calibration values: 1 SVG pixel = 0.25 meters; walking speed = 1.2 m/s
    const calibKeys = [
      { key: 'scale_meters_per_px', value: '0.25' },
      { key: 'walking_speed_mps', value: '1.2' },
      { key: 'corridor_speed_boost', value: '1.0' },
      { key: 'staircase_climb_seconds', value: '25' }
    ];
    for (const item of calibKeys) {
      const existing = db.prepare('SELECT key FROM navigation_calibration WHERE key = ?').get(item.key);
      if (!existing) {
        db.prepare('INSERT INTO navigation_calibration (key, value) VALUES (?, ?)').run(item.key, item.value);
      }
    }

    // 2. Ensure navigation upload directory exists
    const uploadsDir = path.resolve(process.cwd(), 'app', 'static', 'uploads', 'navigation');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // 3. Check if blueprint nodes are already present
    const testBlueprint = db.prepare("SELECT id FROM navigation_nodes WHERE node_code = 'GF_ENTRANCE_CE'").get();
    if (!testBlueprint) {
      console.log('Seeding blueprint nodes into navigation_nodes...');
      const insertStmt = db.prepare(`
        INSERT INTO navigation_nodes (
          node_code, name, building, floor, category, description,
          x_coord, y_coord, photo_url, is_panoramic, is_accessible,
          is_sample_data, is_published, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, 0, ?,
          0, ?, datetime('now'), datetime('now')
        )
      `);

      for (const node of DEFAULT_BLUEPRINT_NODES) {
        const exist = db.prepare('SELECT id FROM navigation_nodes WHERE node_code = ?').get(node.node_code);
        if (!exist) {
          insertStmt.run(
            node.node_code,
            node.name,
            node.building,
            node.floor,
            node.category,
            node.description,
            node.x_coord,
            node.y_coord,
            node.photo_url,
            node.is_accessible ? 1 : 0,
            node.is_published ? 1 : 0
          );
        }
      }
      console.log(`Seeded ${DEFAULT_BLUEPRINT_NODES.length} blueprint nodes.`);
    }
  } catch (err) {
    console.error('Error during initNavDb:', err);
  } finally {
    db.close();
  }
}

// -------------------------------------------------------------
// CRUD and Query Functions
// -------------------------------------------------------------

export function getAllNavNodes(floorFilter = null) {
  const db = getDb();
  try {
    let sql = 'SELECT * FROM navigation_nodes WHERE is_published = 1';
    const params = [];
    if (floorFilter) {
      sql += ' AND floor = ?';
      params.push(floorFilter);
    }
    sql += ' ORDER BY id ASC';
    const rows = db.prepare(sql).all(...params);
    return rows.map(r => ({
      id: r.id,
      node_code: r.node_code,
      name: r.name,
      building: r.building,
      floor: r.floor,
      category: r.category,
      description: r.description,
      x: r.x_coord,
      y: r.y_coord,
      photo: r.photo_url || '/static/images/placeholder_node.jpg',
      isStaircase: r.category === 'Staircase' || (r.node_code && r.node_code.includes('STEPS')),
      is_accessible: !!r.is_accessible,
      is_published: !!r.is_published
    }));
  } finally {
    db.close();
  }
}

export function updateNavNode(id, data) {
  const db = getDb();
  try {
    const fields = [];
    const params = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      params.push(data.name);
    }
    if (data.category !== undefined) {
      fields.push('category = ?');
      params.push(data.category);
    }
    if (data.building !== undefined) {
      fields.push('building = ?');
      params.push(data.building);
    }
    if (data.floor !== undefined) {
      fields.push('floor = ?');
      params.push(data.floor);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      params.push(data.description);
    }
    if (data.x !== undefined || data.x_coord !== undefined) {
      fields.push('x_coord = ?');
      params.push(Number(data.x ?? data.x_coord));
    }
    if (data.y !== undefined || data.y_coord !== undefined) {
      fields.push('y_coord = ?');
      params.push(Number(data.y ?? data.y_coord));
    }
    if (data.photo !== undefined || data.photo_url !== undefined) {
      fields.push('photo_url = ?');
      params.push(data.photo ?? data.photo_url);
    }
    if (data.is_accessible !== undefined) {
      fields.push('is_accessible = ?');
      params.push(data.is_accessible ? 1 : 0);
    }

    if (fields.length === 0) return { success: false, message: 'No fields to update' };

    fields.push("updated_at = datetime('now')");
    params.push(Number(id));

    const result = db.prepare(`UPDATE navigation_nodes SET ${fields.join(', ')} WHERE id = ?`).run(...params);
    return { success: result.changes > 0 };
  } finally {
    db.close();
  }
}

export function createNavNode(data) {
  const db = getDb();
  try {
    const nodeCode = data.node_code || `NODE_${Date.now()}`;
    const result = db.prepare(`
      INSERT INTO navigation_nodes (
        node_code, name, building, floor, category, description,
        x_coord, y_coord, photo_url, is_panoramic, is_accessible,
        is_sample_data, is_published, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, 0, 1,
        0, 1, datetime('now'), datetime('now')
      )
    `).run(
      nodeCode,
      data.name || 'New Campus Location',
      data.building || 'Main Engineering Block',
      data.floor || 'Ground Floor',
      data.category || 'Classroom',
      data.description || '',
      Number(data.x || data.x_coord || 500),
      Number(data.y || data.y_coord || 500),
      data.photo || data.photo_url || '/static/images/placeholder_node.jpg'
    );
    return { success: true, id: result.lastInsertRowid };
  } finally {
    db.close();
  }
}

export function deleteNavNode(id) {
  const db = getDb();
  try {
    const result = db.prepare('DELETE FROM navigation_nodes WHERE id = ?').run(Number(id));
    return { success: result.changes > 0 };
  } finally {
    db.close();
  }
}

export function getCalibrationSettings() {
  const db = getDb();
  try {
    const rows = db.prepare('SELECT key, value FROM navigation_calibration').all();
    const settings = {
      scale_meters_per_px: 0.25,
      walking_speed_mps: 1.2,
      staircase_climb_seconds: 25,
      corridor_speed_boost: 1.0
    };
    for (const r of rows) {
      settings[r.key] = isNaN(Number(r.value)) ? r.value : Number(r.value);
    }
    return settings;
  } finally {
    db.close();
  }
}

export function saveCalibrationSettings(settings) {
  const db = getDb();
  try {
    const updateStmt = db.prepare(`
      INSERT INTO navigation_calibration (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);
    for (const [key, value] of Object.entries(settings)) {
      updateStmt.run(key, String(value));
    }
    return { success: true };
  } finally {
    db.close();
  }
}
