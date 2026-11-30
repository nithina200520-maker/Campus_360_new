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
    node_code: 'GF_LIBRARY',
    name: "Library Block",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Library',
    description: "Central Library Block, study hall and book collection",
    x_coord: 90,
    y_coord: 102,
    photo_url: '/static/images/placeholder_library.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_BANANA_L',
    name: "Banana Ground (West)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-West courtyard",
    x_coord: 230,
    y_coord: 102,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_BANANA_R',
    name: "Banana Ground (East)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-East courtyard",
    x_coord: 400,
    y_coord: 102,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_108',
    name: "108",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 108, North East Wing",
    x_coord: 535,
    y_coord: 78,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_106',
    name: "106",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 106, Top Corridor East",
    x_coord: 535,
    y_coord: 126,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_109',
    name: "109",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 109, Far North East Corner",
    x_coord: 635,
    y_coord: 78,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_107',
    name: "107",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 107, North East Corner",
    x_coord: 635,
    y_coord: 126,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CAED_LAB',
    name: "CAED Lab",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Aided Engineering Drawing (CAED) Laboratory",
    x_coord: 75,
    y_coord: 235,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_103',
    name: "103",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 103, West Wing",
    x_coord: 165,
    y_coord: 235,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GROUND_UPPER_W',
    name: "Ground (West Courtyard)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Courtyard',
    description: "Open courtyard between Room 103 and central walkway",
    x_coord: 275,
    y_coord: 235,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GROUND_UPPER_E',
    name: "Ground (East Courtyard)",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Courtyard',
    description: "Open courtyard between central walkway and Room 110",
    x_coord: 435,
    y_coord: 235,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_110',
    name: "110",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 110, East Wing",
    x_coord: 550,
    y_coord: 210,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_104',
    name: "104",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 104, East Wing",
    x_coord: 550,
    y_coord: 260,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STAFF_EAST',
    name: "Staff Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Academic Faculty & Staff Chamber, East Wing",
    x_coord: 635,
    y_coord: 210,
    photo_url: '/images/navigation/cse_staff_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_105',
    name: "105",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 105, East Wing",
    x_coord: 635,
    y_coord: 260,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GIRLS_WASH',
    name: "Girls Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Girls Sanitation & Restroom facility with wash area",
    x_coord: 205,
    y_coord: 350,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CENTRAL_STAIRS',
    name: "Central Staircase Complex (Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Central double-flight grand staircase connecting Ground Floor to 1st Floor",
    x_coord: 370,
    y_coord: 350,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_BOYS_WASH',
    name: "Boys Washroom",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Restroom',
    description: "Boys Sanitation & Restroom facility with wash area",
    x_coord: 535,
    y_coord: 360,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_PLACEMENT',
    name: "Placement Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Training and Placement Cell, Corporate Relations Office",
    x_coord: 635,
    y_coord: 365,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CHEM_ROOM',
    name: "Chemist-ry room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Engineering Chemistry Practical Laboratory & Instrumentation Room",
    x_coord: 85,
    y_coord: 390,
    photo_url: '/images/navigation/chemistry_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_101',
    name: "101",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 101, West Wing (101- LECTURE HALL)",
    x_coord: 85,
    y_coord: 475,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CHEM_STAFF',
    name: "Chemistry Staff",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staff Room',
    description: "Chemistry Faculty and Laboratory Instructors Staff Room",
    x_coord: 205,
    y_coord: 435,
    photo_url: '/images/navigation/chemistry_staff.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ROOM_102',
    name: "102",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Classroom',
    description: "Lecture Hall 102, West Wing (102- LECTURE HALL)",
    x_coord: 205,
    y_coord: 495,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_GROUND_MID',
    name: "Ground",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Courtyard',
    description: "Central Quadrangle open lawn and assembly ground",
    x_coord: 370,
    y_coord: 475,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_3',
    name: "LAB 3",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computing and Electronics Hardware Laboratory 3",
    x_coord: 550,
    y_coord: 475,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_SEMINAR',
    name: "Seminar Welfare",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Auditorium',
    description: "Main Campus Seminar Hall & Student Welfare Auditorium",
    x_coord: 635,
    y_coord: 485,
    photo_url: '/static/images/placeholder_audi.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_MID_W',
    name: "Stairs (West Corridor Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase on west hallway connecting to 1st Floor",
    x_coord: 310,
    y_coord: 550,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_MID_E',
    name: "Stairs (East Corridor Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Staircase on east hallway connecting to 1st Floor",
    x_coord: 420,
    y_coord: 575,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_2',
    name: "LAB 2",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Programming and Systems Laboratory 2",
    x_coord: 85,
    y_coord: 635,
    photo_url: '/images/navigation/computer_lab_2.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_LAB_1',
    name: "LAB 1",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Laboratory',
    description: "Computer Hardware and Networking Laboratory 1",
    x_coord: 85,
    y_coord: 760,
    photo_url: '/images/navigation/computer_lab_1.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_EC_HOD_W',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (West)",
    x_coord: 205,
    y_coord: 635,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STORE_ROOM',
    name: "Store Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Store Room',
    description: "Departmental Equipment and Lab Store Room",
    x_coord: 205,
    y_coord: 725,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_KABADDI_GROUND',
    name: "Kabaddi Ground",
    building: "Campus Grounds",
    floor: 'Ground Floor',
    category: 'Sports Ground',
    description: "Official College Kabaddi Sports Court & Outdoor Quadrangle",
    x_coord: 370,
    y_coord: 675,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_EC_HOD_E',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (East)",
    x_coord: 550,
    y_coord: 615,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STUDENT_WELFARE',
    name: "Student Welfare Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Student Affairs, Scholarship & Welfare Directorate",
    x_coord: 550,
    y_coord: 675,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_WORKS_OFFICE',
    name: "Works Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Campus Maintenance, Infrastructure & Estate Works Office",
    x_coord: 550,
    y_coord: 735,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_OFFICE',
    name: "Office",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Main Administrative Office, Accounts and Admission Foyer",
    x_coord: 635,
    y_coord: 675,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_AIDS',
    name: "AIDS HOD Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'HOD Chamber',
    description: "Artificial Intelligence & Data Science HOD Chamber and Office",
    x_coord: 175,
    y_coord: 815,
    photo_url: '/images/navigation/aids_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_CURRENT_ROOM',
    name: "Current Room",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Office',
    description: "Current Affairs & Faculty Consultation Room",
    x_coord: 255,
    y_coord: 815,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_ENTRANCE_CE',
    name: "Entrance",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Entrance / Gate',
    description: "Main Campus Portal Entrance with College Signboard & Garden",
    x_coord: 370,
    y_coord: 875,
    photo_url: '/images/navigation/entrance_ce.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_STEPS_ENTRANCE',
    name: "Stairs (Entrance Steps)",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Staircase',
    description: "Main entrance staircase leading up to 1st Floor administration",
    x_coord: 485,
    y_coord: 815,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: 'GF_PRINCIPAL',
    name: "Principal Chamber",
    building: "Main Engineering Block",
    floor: 'Ground Floor',
    category: 'Executive Office',
    description: "College Principal and Executive Dean Secretariat Chamber",
    x_coord: 575,
    y_coord: 815,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_LIBRARY',
    name: "Library Block",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Library',
    description: "Central Library Block, study hall and book collection",
    x_coord: 90,
    y_coord: 102,
    photo_url: '/static/images/placeholder_library.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BANANA_L',
    name: "Banana Ground (West)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-West courtyard",
    x_coord: 230,
    y_coord: 102,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BANANA_R',
    name: "Banana Ground (East)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Sports Ground',
    description: "Outdoor Banana Plantation and North-East courtyard",
    x_coord: 400,
    y_coord: 102,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_108',
    name: "208",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 108, North East Wing",
    x_coord: 535,
    y_coord: 78,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_106',
    name: "206",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 106, Top Corridor East",
    x_coord: 535,
    y_coord: 126,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_109',
    name: "209",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 109, Far North East Corner",
    x_coord: 635,
    y_coord: 78,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_107',
    name: "207",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 107, North East Corner",
    x_coord: 635,
    y_coord: 126,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CAED_LAB',
    name: "CAED Lab",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computer Aided Engineering Drawing (CAED) Laboratory",
    x_coord: 75,
    y_coord: 235,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_103',
    name: "203",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 103, West Wing",
    x_coord: 165,
    y_coord: 235,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_GROUND_UPPER_W',
    name: "Ground (West Courtyard)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Courtyard',
    description: "Open courtyard between Room 103 and central walkway",
    x_coord: 275,
    y_coord: 235,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_GROUND_UPPER_E',
    name: "Ground (East Courtyard)",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Courtyard',
    description: "Open courtyard between central walkway and Room 110",
    x_coord: 435,
    y_coord: 235,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_110',
    name: "210",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 110, East Wing",
    x_coord: 550,
    y_coord: 210,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_104',
    name: "204",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 104, East Wing",
    x_coord: 550,
    y_coord: 260,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STAFF_EAST',
    name: "Staff Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Academic Faculty & Staff Chamber, East Wing",
    x_coord: 635,
    y_coord: 210,
    photo_url: '/images/navigation/cse_staff_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_105',
    name: "205",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 105, East Wing",
    x_coord: 635,
    y_coord: 260,
    photo_url: '/static/images/placeholder_admin.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_GIRLS_WASH',
    name: "Girls Washroom",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "Girls Sanitation & Restroom facility with wash area",
    x_coord: 205,
    y_coord: 350,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CENTRAL_STAIRS',
    name: "Central Staircase Complex (Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Central double-flight grand staircase connecting 1st Floor to 1st Floor",
    x_coord: 370,
    y_coord: 350,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_BOYS_WASH',
    name: "Boys Washroom",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Restroom',
    description: "Boys Sanitation & Restroom facility with wash area",
    x_coord: 535,
    y_coord: 360,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_PLACEMENT',
    name: "Placement Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Training and Placement Cell, Corporate Relations Office",
    x_coord: 635,
    y_coord: 365,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CHEM_ROOM',
    name: "Chemist-ry room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Engineering Chemistry Practical Laboratory & Instrumentation Room",
    x_coord: 85,
    y_coord: 390,
    photo_url: '/images/navigation/chemistry_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_101',
    name: "201",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 101, West Wing (101- LECTURE HALL)",
    x_coord: 85,
    y_coord: 475,
    photo_url: '/images/navigation/room_101.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CHEM_STAFF',
    name: "Chemistry Staff",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staff Room',
    description: "Chemistry Faculty and Laboratory Instructors Staff Room",
    x_coord: 205,
    y_coord: 435,
    photo_url: '/images/navigation/chemistry_staff.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ROOM_102',
    name: "202",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Classroom',
    description: "Lecture Hall 102, West Wing (102- LECTURE HALL)",
    x_coord: 205,
    y_coord: 495,
    photo_url: '/images/navigation/room_102.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_GROUND_MID',
    name: "Ground",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Courtyard',
    description: "Central Quadrangle open lawn and assembly ground",
    x_coord: 370,
    y_coord: 475,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_LAB_3',
    name: "LAB 3",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computing and Electronics Hardware Laboratory 3",
    x_coord: 550,
    y_coord: 475,
    photo_url: '/static/images/placeholder_lab.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_SEMINAR',
    name: "Seminar Welfare",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Auditorium',
    description: "Main Campus Seminar Hall & Student Welfare Auditorium",
    x_coord: 635,
    y_coord: 485,
    photo_url: '/static/images/placeholder_audi.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_MID_W',
    name: "Stairs (West Corridor Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase on west hallway connecting to 1st Floor",
    x_coord: 310,
    y_coord: 550,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_MID_E',
    name: "Stairs (East Corridor Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Staircase on east hallway connecting to 1st Floor",
    x_coord: 420,
    y_coord: 575,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_LAB_2',
    name: "LAB 2",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computer Programming and Systems Laboratory 2",
    x_coord: 85,
    y_coord: 635,
    photo_url: '/images/navigation/computer_lab_2.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_LAB_1',
    name: "LAB 1",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Laboratory',
    description: "Computer Hardware and Networking Laboratory 1",
    x_coord: 85,
    y_coord: 760,
    photo_url: '/images/navigation/computer_lab_1.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_EC_HOD_W',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (West)",
    x_coord: 205,
    y_coord: 635,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STORE_ROOM',
    name: "Store Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Store Room',
    description: "Departmental Equipment and Lab Store Room",
    x_coord: 205,
    y_coord: 725,
    photo_url: '/static/images/placeholder_node.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_KABADDI_GROUND',
    name: "Kabaddi Ground",
    building: "Campus Grounds",
    floor: '1st Floor',
    category: 'Sports Ground',
    description: "Official College Kabaddi Sports Court & Outdoor Quadrangle",
    x_coord: 370,
    y_coord: 675,
    photo_url: '/images/navigation/kabaddi_ground.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_EC_HOD_E',
    name: "E&C HOD Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Electronics & Communication Engineering HOD Office (East)",
    x_coord: 550,
    y_coord: 615,
    photo_url: '/images/chamber.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STUDENT_WELFARE',
    name: "Student Welfare Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Student Affairs, Scholarship & Welfare Directorate",
    x_coord: 550,
    y_coord: 675,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_WORKS_OFFICE',
    name: "Works Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Campus Maintenance, Infrastructure & Estate Works Office",
    x_coord: 550,
    y_coord: 735,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_OFFICE',
    name: "Office",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Main Administrative Office, Accounts and Admission Foyer",
    x_coord: 635,
    y_coord: 675,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_AIDS',
    name: "AIDS HOD Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'HOD Chamber',
    description: "Artificial Intelligence & Data Science HOD Chamber and Office",
    x_coord: 175,
    y_coord: 815,
    photo_url: '/images/navigation/aids_room.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_CURRENT_ROOM',
    name: "Current Room",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Office',
    description: "Current Affairs & Faculty Consultation Room",
    x_coord: 255,
    y_coord: 815,
    photo_url: '/images/office.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_ENTRANCE_CE',
    name: "1st Floor Foyer",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Entrance / Gate',
    description: "Main Campus Portal Entrance with College Signboard & Garden",
    x_coord: 370,
    y_coord: 875,
    photo_url: '/images/navigation/entrance_ce.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_STEPS_ENTRANCE',
    name: "Stairs (1st Floor Foyer Steps)",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Staircase',
    description: "Main entrance staircase leading up to 1st Floor administration",
    x_coord: 485,
    y_coord: 815,
    photo_url: '/images/navigation/lab_near_steps.jpg',
    is_accessible: true,
    is_published: true
  },
  {
    node_code: '1F_PRINCIPAL',
    name: "Principal Chamber",
    building: "Main Engineering Block",
    floor: '1st Floor',
    category: 'Executive Office',
    description: "College Principal and Executive Dean Secretariat Chamber",
    x_coord: 575,
    y_coord: 815,
    photo_url: '/images/chamber.jpg',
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
