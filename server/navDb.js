import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = path.resolve(process.cwd(), 'instance', 'smart_campus_360.db');

export function getDb() {
  return new DatabaseSync(DB_PATH);
}

// Default Blueprint Ground Floor & 1st Floor Nodes
export const DEFAULT_BLUEPRINT_NODES = [
  // ================= GROUND FLOOR NODES =================
  {
    node_code: 'GF_ENTRANCE_CE',
    name: 'Entrance CE',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: 'Main campus portal entrance into Corridor 1 with college signboard & garden',
    x_coord: 490,
    y_coord: 770,
    photo_url: '/images/navigation/entrance_ce.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_AIDS',
    name: 'AI & DS Department',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Department',
    description: 'Artificial Intelligence & Data Science department office & student desk',
    x_coord: 300,
    y_coord: 770,
    photo_url: '/images/navigation/aids_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_KABADDI_GROUND',
    name: 'Kabaddi Ground / Central Courtyard',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: 'Central outdoor courtyard and kabaddi sports ground between corridors',
    x_coord: 500,
    y_coord: 670,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STAFF_WEST',
    name: 'Staff Room (West / CSE Staff)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: 'Faculty and Staff chamber, Corridor 1 West Wing',
    x_coord: 230,
    y_coord: 720,
    photo_url: '/images/navigation/cse_staff_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_1',
    name: 'Lab 1 (Computer Lab 1)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Ground Floor Computing & Hardware Lab 1 (ಗಣಕಯಂತ್ರ ಪ್ರಯೋಗಾಲಯ-1)',
    x_coord: 120,
    y_coord: 760,
    photo_url: '/images/navigation/computer_lab_1.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_2',
    name: 'Lab 2 (Computer Lab 2)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Ground Floor Computing & Programming Lab 2',
    x_coord: 120,
    y_coord: 680,
    photo_url: '/images/navigation/computer_lab_2.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_HOD_RND',
    name: 'HOD Cabin / R&D (Raghu / Staff)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: 'Head of Department, Research & Development Staff Chamber',
    x_coord: 740,
    y_coord: 720,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_OFFICE',
    name: 'Administrative Office',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Office',
    description: 'General Administrative, Accounts & Student Affairs Office',
    x_coord: 890,
    y_coord: 690,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_PRINCIPAL',
    name: 'Principal & Dean Office',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Executive Office',
    description: 'Principal & Dean executive chamber',
    x_coord: 890,
    y_coord: 745,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_1',
    name: 'Staircase 1 (Office Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Staircase 1 near Principal Room & Office leading to 1st Floor',
    x_coord: 890,
    y_coord: 790,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_101',
    name: 'Room 101',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 101, Corridor 2 West Wing (101- LECTURE HALL)',
    x_coord: 100,
    y_coord: 560,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CHEM_LAB',
    name: 'Chemistry Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Engineering Chemistry Practical Laboratory & Analysis Instrumentation',
    x_coord: 170,
    y_coord: 530,
    photo_url: '/images/navigation/chemistry_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CHEM_STAFF',
    name: 'Chemistry Staff Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: 'Chemistry Faculty and Lab Instructors Office',
    x_coord: 210,
    y_coord: 560,
    photo_url: '/images/navigation/chemistry_staff.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_102',
    name: 'Room 102',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 102, Corridor 2 (102- LECTURE HALL)',
    x_coord: 210,
    y_coord: 600,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_2',
    name: 'Staircase 2 (Steps near Lab)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Staircase 2 West connection between GF and 1st Floor near Computing Lab',
    x_coord: 335,
    y_coord: 625,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_3',
    name: 'Staircase 3 (Corridor 2 East Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Staircase 3 East connection between GF and 1st Floor',
    x_coord: 675,
    y_coord: 625,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_3',
    name: 'Lab 3',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computing & Electronics Lab 3',
    x_coord: 820,
    y_coord: 565,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_SEMINAR',
    name: 'Seminar Hall',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Auditorium',
    description: 'Main Campus Seminar Hall & Presentation Auditorium',
    x_coord: 920,
    y_coord: 590,
    photo_url: '/static/images/placeholder_audi.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_103',
    name: 'Room 103',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 103, Corridor 3 West Wing',
    x_coord: 200,
    y_coord: 380,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_MECH_SHED',
    name: 'Mechanical Lab / Shed',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Workshop',
    description: 'Mechanical Engineering Workshop Shed & Fabrication Lab',
    x_coord: 200,
    y_coord: 330,
    photo_url: '/static/images/placeholder_workshop.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GIRLS_WASH',
    name: 'Girls Washroom',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Restroom',
    description: 'Girls Restroom & Sanitation Facility, Corridor 3',
    x_coord: 255,
    y_coord: 450,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CADD_DESIGN',
    name: 'CADD & Design Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Computer Aided Design and 3D Modeling Laboratory',
    x_coord: 90,
    y_coord: 380,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GRAPHICS_LAB',
    name: 'Graphics Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Engineering Graphics & Visual Simulation Lab',
    x_coord: 90,
    y_coord: 320,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_4',
    name: 'Staircase 4 (Central West Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Central West Staircase connecting Corridor 3 to 1st Floor',
    x_coord: 335,
    y_coord: 495,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_5',
    name: 'Staircase 5 (Central East Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Central East Staircase connecting Corridor 3 to 1st Floor',
    x_coord: 440,
    y_coord: 495,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_MID_W',
    name: 'Staircase Mid-West (Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Courtyard Mid-West staircase to 1st floor',
    x_coord: 375,
    y_coord: 415,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_MID_E',
    name: 'Staircase Mid-East (Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'Courtyard Mid-East staircase to 1st floor',
    x_coord: 590,
    y_coord: 415,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_104',
    name: 'Room 104',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 104, Corridor 3 East Wing',
    x_coord: 740,
    y_coord: 380,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_110',
    name: 'Room 110',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 110, Corridor 3',
    x_coord: 740,
    y_coord: 340,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_105',
    name: 'Room 105',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 105, Corridor 3',
    x_coord: 840,
    y_coord: 365,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_COMP_NET_LAB',
    name: 'Computer Network Lab',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: 'Networking protocols, CISCO switches and routing laboratory',
    x_coord: 880,
    y_coord: 405,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_BOYS_WASH_1',
    name: 'Boys Washroom (Wing A)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Restroom',
    description: 'Boys Restroom facility near Network Lab',
    x_coord: 880,
    y_coord: 435,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_BOYS_WASH_2',
    name: 'Boys Washroom (Wing B)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Restroom',
    description: 'Boys Restroom facility near Training Room',
    x_coord: 830,
    y_coord: 480,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_TRAINING_ROOM',
    name: 'Training Room / Placement Cell',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Placement training and corporate interview presentation hall',
    x_coord: 920,
    y_coord: 485,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LIBRARY',
    name: 'Central Library & Reading Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Library',
    description: 'Central Library, digital catalog, reading area and reference archives',
    x_coord: 190,
    y_coord: 260,
    photo_url: '/static/images/placeholder_library.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_6',
    name: 'Staircase 6 (North-West Library Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'North-West staircase near Central Library',
    x_coord: 335,
    y_coord: 285,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_7',
    name: 'Staircase 7 (North-East Corridor Steps)',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Staircase',
    description: 'North-East staircase near Room 106 and Exit Gate',
    x_coord: 625,
    y_coord: 265,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_106',
    name: 'Room 106',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 106, Top Corridor East',
    x_coord: 740,
    y_coord: 245,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_108',
    name: 'Room 108',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 108, North Corridor',
    x_coord: 740,
    y_coord: 190,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_107',
    name: 'Room 107',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 107, North East Wing',
    x_coord: 865,
    y_coord: 215,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_109',
    name: 'Room 109',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Lecture Hall 109, Far North East Corner',
    x_coord: 865,
    y_coord: 145,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_TUTORIAL',
    name: 'Tutorial Room',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Classroom',
    description: 'Interactive tutorial and small group discussion chamber',
    x_coord: 890,
    y_coord: 310,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_EXIT_GATE',
    name: 'Exit Gate Hall',
    building: 'Main Engineering Block',
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: 'East wing campus exit hallway and foyer',
    x_coord: 850,
    y_coord: 275,
    photo_url: '/static/images/placeholder_gate.jpg',
    is_accessible: true,
    is_published: true
  },

  // ================= 1ST FLOOR NODES =================
  {
    node_code: '1F_CSE_DEPT',
    name: 'CSE Department Main Office',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Department',
    description: 'Computer Science and Engineering department main office',
    x_coord: 300,
    y_coord: 770,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_FACULTY_WEST',
    name: 'Faculty Staff Room (1st Floor)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staff Room',
    description: 'Faculty Staff Room for 1st Floor departments',
    x_coord: 230,
    y_coord: 720,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ADV_LAB_1',
    name: 'Advanced Software Lab 1',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Advanced Software Engineering & Full-Stack Development Lab',
    x_coord: 120,
    y_coord: 760,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ADV_LAB_2',
    name: 'Systems & Networks Lab 2',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Operating Systems & Distributed Networks Lab',
    x_coord: 120,
    y_coord: 680,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_HOD_CSE',
    name: 'HOD Office - Computer Science',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: 'Head of Department - Computer Science & Engineering',
    x_coord: 740,
    y_coord: 720,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_DEAN_ACAD',
    name: 'Dean Academic Affairs Office',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Executive Office',
    description: 'Office of Dean Academics & Curriculum Planning',
    x_coord: 890,
    y_coord: 690,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CONF_ROOM',
    name: 'Executive Conference Room',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Auditorium',
    description: 'Board Meeting & Faculty Academic Senate Conference Room',
    x_coord: 890,
    y_coord: 745,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_1',
    name: 'Staircase 1 (Office Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Staircase 1 connecting 1st Floor to Ground Floor',
    x_coord: 890,
    y_coord: 790,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_201',
    name: 'Room 201',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 201, 1st Floor Corridor 2',
    x_coord: 100,
    y_coord: 560,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_PHYSICS_LAB',
    name: 'Physics & Optics Lab',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Engineering Physics & Laser Optics Experimental Lab',
    x_coord: 170,
    y_coord: 530,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_PHYSICS_STAFF',
    name: 'Physics Staff Room',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staff Room',
    description: 'Physics Department Faculty and Staff Room',
    x_coord: 210,
    y_coord: 560,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_202',
    name: 'Room 202',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 202, 1st Floor Corridor 2',
    x_coord: 210,
    y_coord: 600,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_2',
    name: 'Staircase 2 (Corridor 2 West Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Staircase 2 West connection between 1st Floor and Ground Floor',
    x_coord: 335,
    y_coord: 625,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_3',
    name: 'Staircase 3 (Corridor 2 East Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Staircase 3 East connection between 1st Floor and Ground Floor',
    x_coord: 675,
    y_coord: 625,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_AI_PROJECT_LAB',
    name: 'AI & Robotics Project Lab',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Artificial Intelligence, Computer Vision & Autonomous Robotics Lab',
    x_coord: 820,
    y_coord: 565,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_SEMINAR_BALCONY',
    name: 'Seminar Hall (Upper Tier)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Auditorium',
    description: 'Seminar Hall Balcony & Upper Tier Seating',
    x_coord: 920,
    y_coord: 590,
    photo_url: '/static/images/placeholder_audi.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_203',
    name: 'Room 203',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 203, 1st Floor Corridor 3',
    x_coord: 200,
    y_coord: 380,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_MECH_SIM_LAB',
    name: 'Mechanical Simulation Lab',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Finite Element Analysis & CFD Modeling Lab',
    x_coord: 200,
    y_coord: 330,
    photo_url: '/static/images/placeholder_workshop.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_GIRLS_WASH',
    name: 'Girls Washroom (1st Floor)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Restroom',
    description: 'Girls Restroom & Washroom, 1st Floor',
    x_coord: 255,
    y_coord: 450,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_IOT_LAB',
    name: 'IoT & Embedded Systems Lab',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Microcontrollers, ARM, Raspberry Pi & Sensor Networks Lab',
    x_coord: 90,
    y_coord: 380,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_DATA_SCIENCE_LAB',
    name: 'Data Science Research Lab',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Big Data Analytics & Machine Learning High-Performance Compute Lab',
    x_coord: 90,
    y_coord: 320,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_4',
    name: 'Staircase 4 (Central West Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Central West Staircase connecting 1st Floor to Ground Floor',
    x_coord: 335,
    y_coord: 495,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_5',
    name: 'Staircase 5 (Central East Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Central East Staircase connecting 1st Floor to Ground Floor',
    x_coord: 440,
    y_coord: 495,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_MID_W',
    name: 'Staircase Mid-West (Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Courtyard Mid-West Staircase connecting 1st Floor to Ground Floor',
    x_coord: 375,
    y_coord: 415,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_MID_E',
    name: 'Staircase Mid-East (Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'Courtyard Mid-East Staircase connecting 1st Floor to Ground Floor',
    x_coord: 590,
    y_coord: 415,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_204',
    name: 'Room 204',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 204, 1st Floor Corridor 3',
    x_coord: 740,
    y_coord: 380,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_210',
    name: 'Room 210',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 210, 1st Floor Corridor 3',
    x_coord: 740,
    y_coord: 340,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_205',
    name: 'Room 205',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 205, 1st Floor Corridor 3',
    x_coord: 840,
    y_coord: 365,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CYBER_SEC_LAB',
    name: 'Cyber Security & Cloud Lab',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Laboratory',
    description: 'Cloud Computing, AWS, Threat Intelligence & Ethical Hacking Lab',
    x_coord: 880,
    y_coord: 405,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BOYS_WASH_1',
    name: 'Boys Washroom (1st Floor A)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Restroom',
    description: 'Boys Restroom facility on 1st Floor near Cyber Lab',
    x_coord: 880,
    y_coord: 435,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BOYS_WASH_2',
    name: 'Boys Washroom (1st Floor B)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Restroom',
    description: 'Boys Restroom facility on 1st Floor near Incubation Cell',
    x_coord: 830,
    y_coord: 480,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_INCUBATION_CELL',
    name: 'Incubation & Startup Cell',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Office',
    description: 'Entrepreneurship Development Cell & Innovation Hub',
    x_coord: 920,
    y_coord: 485,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_DIGITAL_LIBRARY',
    name: 'Digital Library Reference Deck',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Library',
    description: 'E-Journal access, IEEE Xplore terminals and quiet research carrels',
    x_coord: 190,
    y_coord: 260,
    photo_url: '/static/images/placeholder_library.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_6',
    name: 'Staircase 6 (North-West Library Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'North-West staircase connecting 1st Floor to Ground Floor',
    x_coord: 335,
    y_coord: 285,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_7',
    name: 'Staircase 7 (North-East Corridor Steps)',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Staircase',
    description: 'North-East staircase connecting 1st Floor to Ground Floor',
    x_coord: 625,
    y_coord: 265,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_206',
    name: 'Room 206',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 206, North Corridor East',
    x_coord: 740,
    y_coord: 245,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_208',
    name: 'Room 208',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 208, North Corridor',
    x_coord: 740,
    y_coord: 190,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_207',
    name: 'Room 207',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 207, North East Wing',
    x_coord: 865,
    y_coord: 215,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_209',
    name: 'Room 209',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: 'Lecture Hall 209, North East Corner',
    x_coord: 865,
    y_coord: 145,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_TUTORIAL_2',
    name: 'Tutorial Room 2',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Classroom',
    description: '1st Floor Tutorial and Group Study Seminar Room',
    x_coord: 890,
    y_coord: 310,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STUDENT_COUNCIL',
    name: 'Student Council Room',
    building: 'Main Engineering Block',
    floor: '1st Floor',
    category: 'Office',
    description: 'Student Council Headquarters & Activity Room',
    x_coord: 850,
    y_coord: 275,
    photo_url: '/images/office.jpg',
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
