import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = path.resolve(process.cwd(), 'instance', 'smart_campus_360.db');

export function getDb() {
  return new DatabaseSync(DB_PATH);
}

// Default Blueprint Ground Floor & 1st Floor Nodes (Matches CAD Blueprint Image 2 & 5)
export const DEFAULT_BLUEPRINT_NODES = [
  {
    "node_code": "GF_LIBRARY",
    "name": "Library Block",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Library",
    "description": "Central Library Block, study hall and book collection",
    "x_coord": 90,
    "y_coord": 102,
    "photo_url": "/static/images/placeholder_library.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_BANANA_L",
    "name": "Banana Ground (West)",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-West courtyard",
    "x_coord": 230,
    "y_coord": 102,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STEPS_TOP_W",
    "name": "Stairs (Top West Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "North-West Wing Stairs to First Floor",
    "x_coord": 235,
    "y_coord": 158,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_BANANA_R",
    "name": "Banana Ground (East)",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-East courtyard",
    "x_coord": 400,
    "y_coord": 102,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STEPS_TOP_E",
    "name": "Stairs (Top East Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "North-East Wing Stairs to First Floor",
    "x_coord": 485,
    "y_coord": 158,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_108",
    "name": "108",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 108, North East Wing",
    "x_coord": 535,
    "y_coord": 78,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_106",
    "name": "106",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 106, Top Corridor East",
    "x_coord": 535,
    "y_coord": 126,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_109",
    "name": "109",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 109, Far North East Corner",
    "x_coord": 635,
    "y_coord": 78,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_107",
    "name": "107",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 107, North East Corner",
    "x_coord": 635,
    "y_coord": 126,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_CAED_LAB",
    "name": "CAED Lab",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Aided Engineering Drawing (CAED) Laboratory",
    "x_coord": 75,
    "y_coord": 245,
    "photo_url": "/static/images/placeholder_lab.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_103",
    "name": "103",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 103, West Wing",
    "x_coord": 165,
    "y_coord": 245,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_GROUND_UPPER_W",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 103 and central walkway",
    "x_coord": 275,
    "y_coord": 245,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_GROUND_UPPER_E",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 110/104 and central walkway",
    "x_coord": 465,
    "y_coord": 245,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_110",
    "name": "110",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 110, East Corridor Upper",
    "x_coord": 550,
    "y_coord": 215,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_104",
    "name": "104",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 104, East Corridor Lower",
    "x_coord": 550,
    "y_coord": 265,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STAFF_EAST",
    "name": "Staff Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Faculty Staff Room, East Academic Wing",
    "x_coord": 635,
    "y_coord": 215,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_105",
    "name": "105",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 105, East Wing",
    "x_coord": 635,
    "y_coord": 265,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_GIRLS_WASH",
    "name": "Girls Washroom",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Restroom",
    "description": "Female Restroom and Amenities",
    "x_coord": 165,
    "y_coord": 380,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_CENTRAL_STAIRS",
    "name": "Central Staircase Complex (Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "Main 4-Wing Central Staircase connecting Ground to First Floor",
    "x_coord": 370,
    "y_coord": 385,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_BOYS_WASH",
    "name": "Boys Washroom",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Restroom",
    "description": "Male Restroom and Amenities",
    "x_coord": 575,
    "y_coord": 380,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_PLACEMENT",
    "name": "Placement Office",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Training and Placement Department Office",
    "x_coord": 650,
    "y_coord": 380,
    "photo_url": "/images/navigation/office.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_CHEM_ROOM",
    "name": "Chemist-ry Lab",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "General Chemistry Laboratory and experimental desks",
    "x_coord": 75,
    "y_coord": 440,
    "photo_url": "/images/navigation/chemistry_lab.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_CHEM_STAFF",
    "name": "Chemistry Lab",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Chemistry Department Advanced Laboratory and Faculty Station",
    "x_coord": 165,
    "y_coord": 440,
    "photo_url": "/images/navigation/chemistry_staff.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_101",
    "name": "101",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Classroom 101, Academic Hall",
    "x_coord": 75,
    "y_coord": 510,
    "photo_url": "/images/navigation/room_101.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ROOM_102",
    "name": "102",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Classroom 102, Academic Hall",
    "x_coord": 165,
    "y_coord": 510,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_GROUND_MID",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Courtyard",
    "description": "Central open air courtyard garden",
    "x_coord": 370,
    "y_coord": 490,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_LAB_3",
    "name": "LAB 3",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Network and Programming Laboratory 3",
    "x_coord": 565,
    "y_coord": 490,
    "photo_url": "/images/navigation/computer_lab_1.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_SEMINAR",
    "name": "Seminar Welfare",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Auditorium",
    "description": "Seminar and Welfare Hall for college conferences",
    "x_coord": 650,
    "y_coord": 500,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STEPS_MID_W",
    "name": "Stairs (West Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "West Central Corridor flight of steps",
    "x_coord": 235,
    "y_coord": 560,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STEPS_MID_E",
    "name": "Stairs (East Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "East Central Corridor flight of steps",
    "x_coord": 415,
    "y_coord": 560,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_LAB_2",
    "name": "LAB 2",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 2",
    "x_coord": 75,
    "y_coord": 640,
    "photo_url": "/images/navigation/computer_lab_2.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_LAB_1",
    "name": "LAB 1",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 1",
    "x_coord": 75,
    "y_coord": 735,
    "photo_url": "/images/navigation/computer_lab_1.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_EC_HOD_W",
    "name": "CSE Staff Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Computer Science & Engineering Staff Station",
    "x_coord": 175,
    "y_coord": 640,
    "photo_url": "/images/navigation/cse_staff_room.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STORE_ROOM",
    "name": "Store Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Utility",
    "description": "Department Supplies and Hardware Store",
    "x_coord": 175,
    "y_coord": 735,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_KABADDI_GROUND",
    "name": "Kabaddi Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Sports Ground",
    "description": "Open Kabaddi Arena & Sports Ground",
    "x_coord": 370,
    "y_coord": 685,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_EC_HOD_E",
    "name": "E&C HOD Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "HOD Chamber",
    "description": "Electronics & Communication HOD Executive Chamber",
    "x_coord": 550,
    "y_coord": 620,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STUDENT_WELFARE",
    "name": "CSE HOD Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "HOD Chamber",
    "description": "Computer Science & Engineering HOD Chamber",
    "x_coord": 550,
    "y_coord": 670,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_WORKS_OFFICE",
    "name": "Student Welfare Office",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Student Affairs and Welfare Administration",
    "x_coord": 550,
    "y_coord": 730,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_OFFICE",
    "name": "Office",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Administrative Office",
    "description": "Main College Administrative and Admissions Office",
    "x_coord": 650,
    "y_coord": 700,
    "photo_url": "/images/navigation/office.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_AIDS",
    "name": "AIDS HOD Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "HOD Chamber",
    "description": "AI & Data Science Department HOD Chamber",
    "x_coord": 155,
    "y_coord": 845,
    "photo_url": "/images/navigation/aids_room.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_CURRENT_ROOM",
    "name": "Current Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Utility",
    "description": "Electrical Distribution and Main Switch Room",
    "x_coord": 245,
    "y_coord": 845,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_ENTRANCE_CE",
    "name": "Entrance",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Campus Gate",
    "description": "Main Academic Block Central Porch & Entrance Gate",
    "x_coord": 370,
    "y_coord": 855,
    "photo_url": "/images/navigation/entrance_ce.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_STEPS_ENTRANCE",
    "name": "Stairs (Entrance Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "Entrance Foyer Staircase to Upper Floors",
    "x_coord": 485,
    "y_coord": 845,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "GF_PRINCIPAL",
    "name": "Principal Chamber",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Executive Office",
    "description": "Executive Office of the Principal and Boardroom",
    "x_coord": 575,
    "y_coord": 845,
    "photo_url": "/images/navigation/chamber.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_LIBRARY",
    "name": "Library Block",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Library",
    "description": "Central Library Block, study hall and book collection",
    "x_coord": 90,
    "y_coord": 102,
    "photo_url": "/static/images/placeholder_library.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_BANANA_L",
    "name": "Banana Ground (West)",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-West courtyard",
    "x_coord": 230,
    "y_coord": 102,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STEPS_TOP_W",
    "name": "Stairs (Top West Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "North-West Wing Stairs to First Floor",
    "x_coord": 235,
    "y_coord": 158,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_BANANA_R",
    "name": "Banana Ground (East)",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-East courtyard",
    "x_coord": 400,
    "y_coord": 102,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STEPS_TOP_E",
    "name": "Stairs (Top East Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "North-East Wing Stairs to First Floor",
    "x_coord": 485,
    "y_coord": 158,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_108",
    "name": "208",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 108, North East Wing",
    "x_coord": 535,
    "y_coord": 78,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_106",
    "name": "206",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 106, Top Corridor East",
    "x_coord": 535,
    "y_coord": 126,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_109",
    "name": "209",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 109, Far North East Corner",
    "x_coord": 635,
    "y_coord": 78,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_107",
    "name": "207",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 107, North East Corner",
    "x_coord": 635,
    "y_coord": 126,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_CAED_LAB",
    "name": "CAED Lab",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Aided Engineering Drawing (CAED) Laboratory",
    "x_coord": 75,
    "y_coord": 245,
    "photo_url": "/static/images/placeholder_lab.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_103",
    "name": "203",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 103, West Wing",
    "x_coord": 165,
    "y_coord": 245,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_GROUND_UPPER_W",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 103 and central walkway",
    "x_coord": 275,
    "y_coord": 245,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_GROUND_UPPER_E",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 110/104 and central walkway",
    "x_coord": 465,
    "y_coord": 245,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_110",
    "name": "110",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 110, East Corridor Upper",
    "x_coord": 550,
    "y_coord": 215,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_104",
    "name": "204",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 104, East Corridor Lower",
    "x_coord": 550,
    "y_coord": 265,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STAFF_EAST",
    "name": "Staff Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Faculty Staff Room, East Academic Wing",
    "x_coord": 635,
    "y_coord": 215,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_105",
    "name": "205",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 105, East Wing",
    "x_coord": 635,
    "y_coord": 265,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_GIRLS_WASH",
    "name": "Girls Washroom",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Restroom",
    "description": "Female Restroom and Amenities",
    "x_coord": 165,
    "y_coord": 380,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_CENTRAL_STAIRS",
    "name": "Central Staircase Complex (Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "Main 4-Wing Central Staircase connecting Ground to First Floor",
    "x_coord": 370,
    "y_coord": 385,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_BOYS_WASH",
    "name": "Boys Washroom",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Restroom",
    "description": "Male Restroom and Amenities",
    "x_coord": 575,
    "y_coord": 380,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_PLACEMENT",
    "name": "Placement Office",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Training and Placement Department Office",
    "x_coord": 650,
    "y_coord": 380,
    "photo_url": "/images/navigation/office.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_CHEM_ROOM",
    "name": "Chemist-ry Lab",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "General Chemistry Laboratory and experimental desks",
    "x_coord": 75,
    "y_coord": 440,
    "photo_url": "/images/navigation/chemistry_lab.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_CHEM_STAFF",
    "name": "Chemistry Lab",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Chemistry Department Advanced Laboratory and Faculty Station",
    "x_coord": 165,
    "y_coord": 440,
    "photo_url": "/images/navigation/chemistry_staff.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_101",
    "name": "201",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Classroom 101, Academic Hall",
    "x_coord": 75,
    "y_coord": 510,
    "photo_url": "/images/navigation/room_101.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ROOM_102",
    "name": "202",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Classroom 102, Academic Hall",
    "x_coord": 165,
    "y_coord": 510,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_GROUND_MID",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Courtyard",
    "description": "Central open air courtyard garden",
    "x_coord": 370,
    "y_coord": 490,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_LAB_3",
    "name": "LAB 3",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Network and Programming Laboratory 3",
    "x_coord": 565,
    "y_coord": 490,
    "photo_url": "/images/navigation/computer_lab_1.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_SEMINAR",
    "name": "Seminar Welfare",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Auditorium",
    "description": "Seminar and Welfare Hall for college conferences",
    "x_coord": 650,
    "y_coord": 500,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STEPS_MID_W",
    "name": "Stairs (West Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "West Central Corridor flight of steps",
    "x_coord": 235,
    "y_coord": 560,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STEPS_MID_E",
    "name": "Stairs (East Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "East Central Corridor flight of steps",
    "x_coord": 415,
    "y_coord": 560,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_LAB_2",
    "name": "LAB 2",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 2",
    "x_coord": 75,
    "y_coord": 640,
    "photo_url": "/images/navigation/computer_lab_2.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_LAB_1",
    "name": "LAB 1",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 1",
    "x_coord": 75,
    "y_coord": 735,
    "photo_url": "/images/navigation/computer_lab_1.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_EC_HOD_W",
    "name": "CSE Staff Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Computer Science & Engineering Staff Station",
    "x_coord": 175,
    "y_coord": 640,
    "photo_url": "/images/navigation/cse_staff_room.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STORE_ROOM",
    "name": "Store Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Utility",
    "description": "Department Supplies and Hardware Store",
    "x_coord": 175,
    "y_coord": 735,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_KABADDI_GROUND",
    "name": "Kabaddi Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Sports Ground",
    "description": "Open Kabaddi Arena & Sports Ground",
    "x_coord": 370,
    "y_coord": 685,
    "photo_url": "/images/navigation/kabaddi_ground.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_EC_HOD_E",
    "name": "E&C HOD Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "HOD Chamber",
    "description": "Electronics & Communication HOD Executive Chamber",
    "x_coord": 550,
    "y_coord": 620,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STUDENT_WELFARE",
    "name": "CSE HOD Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "HOD Chamber",
    "description": "Computer Science & Engineering HOD Chamber",
    "x_coord": 550,
    "y_coord": 670,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_WORKS_OFFICE",
    "name": "Student Welfare Office",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Student Affairs and Welfare Administration",
    "x_coord": 550,
    "y_coord": 730,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_OFFICE",
    "name": "Office",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Administrative Office",
    "description": "Main College Administrative and Admissions Office",
    "x_coord": 650,
    "y_coord": 700,
    "photo_url": "/images/navigation/office.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_AIDS",
    "name": "AIDS HOD Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "HOD Chamber",
    "description": "AI & Data Science Department HOD Chamber",
    "x_coord": 155,
    "y_coord": 845,
    "photo_url": "/images/navigation/aids_room.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_CURRENT_ROOM",
    "name": "Current Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Utility",
    "description": "Electrical Distribution and Main Switch Room",
    "x_coord": 245,
    "y_coord": 845,
    "photo_url": "/static/images/placeholder_admin.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_ENTRANCE_CE",
    "name": "Entrance",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Campus Gate",
    "description": "Main Academic Block Central Porch & Entrance Gate",
    "x_coord": 370,
    "y_coord": 855,
    "photo_url": "/images/navigation/entrance_ce.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_STEPS_ENTRANCE",
    "name": "Stairs (Entrance Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "Entrance Foyer Staircase to Upper Floors",
    "x_coord": 485,
    "y_coord": 845,
    "photo_url": "/images/navigation/lab_near_steps.jpg",
    "is_accessible": true,
    "is_published": true
  },
  {
    "node_code": "FF_PRINCIPAL",
    "name": "Principal Chamber",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Executive Office",
    "description": "Executive Office of the Principal and Boardroom",
    "x_coord": 575,
    "y_coord": 845,
    "photo_url": "/images/navigation/chamber.jpg",
    "is_accessible": true,
    "is_published": true
  }
];

// -------------------------------------------------------------
// Database Initialization & Calibration
// -------------------------------------------------------------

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
