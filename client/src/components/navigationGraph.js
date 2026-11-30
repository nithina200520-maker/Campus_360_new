// navigationGraph.js - CAD Blueprint Nodes & Corridor Network

export const INITIAL_BLUEPRINT_NODES = [
  {
    "node_code": "GF_LIBRARY",
    "name": "Library Block",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Library",
    "description": "Central Library Block, study hall and book collection",
    "x": 90,
    "y": 102,
    "width": 110,
    "height": 95,
    "icon": "library",
    "photo": "/static/images/placeholder_library.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 115,
      "y": 158
    },
    "nearestWp": "W_TOP_LIB"
  },
  {
    "node_code": "GF_BANANA_L",
    "name": "Banana Ground (West)",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-West courtyard",
    "x": 230,
    "y": 102,
    "width": 140,
    "height": 95,
    "icon": "leaf",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 230,
      "y": 158
    },
    "nearestWp": "W_TOP_BANANA_W"
  },
  {
    "node_code": "GF_STEPS_TOP_W",
    "name": "Stairs (Top West Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "North-West Wing Stairs to First Floor",
    "x": 235,
    "y": 158,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 235,
      "y": 158
    },
    "nearestWp": "W_TOP_STAIR_W"
  },
  {
    "node_code": "GF_BANANA_R",
    "name": "Banana Ground (East)",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-East courtyard",
    "x": 400,
    "y": 102,
    "width": 140,
    "height": 95,
    "icon": "leaf",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 400,
      "y": 158
    },
    "nearestWp": "W_TOP_BANANA_E"
  },
  {
    "node_code": "GF_STEPS_TOP_E",
    "name": "Stairs (Top East Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "North-East Wing Stairs to First Floor",
    "x": 485,
    "y": 158,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 485,
      "y": 158
    },
    "nearestWp": "W_TOP_STAIR_E"
  },
  {
    "node_code": "GF_ROOM_108",
    "name": "108",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 108, North East Wing",
    "x": 535,
    "y": 78,
    "width": 90,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 535,
      "y": 158
    },
    "nearestWp": "W_TOP_108_106"
  },
  {
    "node_code": "GF_ROOM_106",
    "name": "106",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 106, Top Corridor East",
    "x": 535,
    "y": 126,
    "width": 90,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 535,
      "y": 158
    },
    "nearestWp": "W_TOP_108_106"
  },
  {
    "node_code": "GF_ROOM_109",
    "name": "109",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 109, Far North East Corner",
    "x": 635,
    "y": 78,
    "width": 70,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 635,
      "y": 158
    },
    "nearestWp": "W_TOP_109_107"
  },
  {
    "node_code": "GF_ROOM_107",
    "name": "107",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 107, North East Corner",
    "x": 635,
    "y": 126,
    "width": 70,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 635,
      "y": 158
    },
    "nearestWp": "W_TOP_109_107"
  },
  {
    "node_code": "GF_CAED_LAB",
    "name": "CAED Lab",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Aided Engineering Drawing (CAED) Laboratory",
    "x": 75,
    "y": 245,
    "width": 80,
    "height": 110,
    "icon": "lab",
    "photo": "/static/images/placeholder_lab.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 245
    },
    "nearestWp": "W_WEST_103_CAED"
  },
  {
    "node_code": "GF_ROOM_103",
    "name": "103",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 103, West Wing",
    "x": 165,
    "y": 245,
    "width": 80,
    "height": 110,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 245
    },
    "nearestWp": "W_WEST_103_CAED"
  },
  {
    "node_code": "GF_GROUND_UPPER_W",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 103 and central walkway",
    "x": 275,
    "y": 245,
    "width": 120,
    "height": 110,
    "icon": "sun",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 245
    },
    "nearestWp": "W_CENTER_N_MID"
  },
  {
    "node_code": "GF_GROUND_UPPER_E",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 110/104 and central walkway",
    "x": 465,
    "y": 245,
    "width": 120,
    "height": 110,
    "icon": "sun",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 245
    },
    "nearestWp": "W_CENTER_N_MID"
  },
  {
    "node_code": "GF_ROOM_110",
    "name": "110",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 110, East Corridor Upper",
    "x": 550,
    "y": 215,
    "width": 70,
    "height": 50,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 245
    },
    "nearestWp": "W_EAST_104_110"
  },
  {
    "node_code": "GF_ROOM_104",
    "name": "104",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 104, East Corridor Lower",
    "x": 550,
    "y": 265,
    "width": 70,
    "height": 50,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 245
    },
    "nearestWp": "W_EAST_104_110"
  },
  {
    "node_code": "GF_STAFF_EAST",
    "name": "Staff Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Faculty Staff Room, East Academic Wing",
    "x": 635,
    "y": 215,
    "width": 70,
    "height": 50,
    "icon": "users",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 295
    },
    "nearestWp": "W_EAST_105_STAFF"
  },
  {
    "node_code": "GF_ROOM_105",
    "name": "105",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Lecture Hall 105, East Wing",
    "x": 635,
    "y": 265,
    "width": 70,
    "height": 50,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 295
    },
    "nearestWp": "W_EAST_105_STAFF"
  },
  {
    "node_code": "GF_GIRLS_WASH",
    "name": "Girls Washroom",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Restroom",
    "description": "Female Restroom and Amenities",
    "x": 165,
    "y": 380,
    "width": 65,
    "height": 80,
    "icon": "restroom",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 195,
      "y": 330
    },
    "nearestWp": "W_STAIRS_NW"
  },
  {
    "node_code": "GF_CENTRAL_STAIRS",
    "name": "Central Staircase Complex (Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "Main 4-Wing Central Staircase connecting Ground to First Floor",
    "x": 370,
    "y": 385,
    "width": 260,
    "height": 95,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 330
    },
    "nearestWp": "W_STAIRS_N"
  },
  {
    "node_code": "GF_BOYS_WASH",
    "name": "Boys Washroom",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Restroom",
    "description": "Male Restroom and Amenities",
    "x": 575,
    "y": 380,
    "width": 65,
    "height": 80,
    "icon": "restroom",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 545,
      "y": 330
    },
    "nearestWp": "W_STAIRS_NE"
  },
  {
    "node_code": "GF_PLACEMENT",
    "name": "Placement Office",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Training and Placement Department Office",
    "x": 650,
    "y": 380,
    "width": 70,
    "height": 80,
    "icon": "briefcase",
    "photo": "/images/navigation/office.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 385
    },
    "nearestWp": "W_EAST_PLACEMENT"
  },
  {
    "node_code": "GF_CHEM_ROOM",
    "name": "Chemist-ry Lab",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "General Chemistry Laboratory and experimental desks",
    "x": 75,
    "y": 440,
    "width": 75,
    "height": 70,
    "icon": "flask",
    "photo": "/images/navigation/chemistry_lab.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 440
    },
    "nearestWp": "W_WEST_STAIRS_S"
  },
  {
    "node_code": "GF_CHEM_STAFF",
    "name": "Chemistry Lab",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Chemistry Department Advanced Laboratory and Faculty Station",
    "x": 165,
    "y": 440,
    "width": 75,
    "height": 70,
    "icon": "flask",
    "photo": "/images/navigation/chemistry_staff.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 440
    },
    "nearestWp": "W_WEST_STAIRS_S"
  },
  {
    "node_code": "GF_ROOM_101",
    "name": "101",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Classroom 101, Academic Hall",
    "x": 75,
    "y": 510,
    "width": 75,
    "height": 70,
    "icon": "room",
    "photo": "/images/navigation/room_101.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 490
    },
    "nearestWp": "W_WEST_CHEM_101"
  },
  {
    "node_code": "GF_ROOM_102",
    "name": "102",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Classroom",
    "description": "Classroom 102, Academic Hall",
    "x": 165,
    "y": 510,
    "width": 75,
    "height": 70,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 530
    },
    "nearestWp": "W_WEST_CHEM_101"
  },
  {
    "node_code": "GF_GROUND_MID",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Courtyard",
    "description": "Central open air courtyard garden",
    "x": 370,
    "y": 490,
    "width": 260,
    "height": 110,
    "icon": "sun",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 560
    },
    "nearestWp": "W_MID_GROUND_C"
  },
  {
    "node_code": "GF_LAB_3",
    "name": "LAB 3",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Network and Programming Laboratory 3",
    "x": 565,
    "y": 490,
    "width": 70,
    "height": 110,
    "icon": "code",
    "photo": "/images/navigation/computer_lab_1.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 535,
      "y": 560
    },
    "nearestWp": "W_MID_LAB3"
  },
  {
    "node_code": "GF_SEMINAR",
    "name": "Seminar Welfare",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Auditorium",
    "description": "Seminar and Welfare Hall for college conferences",
    "x": 650,
    "y": 500,
    "width": 70,
    "height": 130,
    "icon": "monitor",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 500
    },
    "nearestWp": "W_EAST_SEMINAR"
  },
  {
    "node_code": "GF_STEPS_MID_W",
    "name": "Stairs (West Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "West Central Corridor flight of steps",
    "x": 235,
    "y": 560,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 235,
      "y": 560
    },
    "nearestWp": "W_MID_STAIRS_W"
  },
  {
    "node_code": "GF_STEPS_MID_E",
    "name": "Stairs (East Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "East Central Corridor flight of steps",
    "x": 415,
    "y": 560,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 415,
      "y": 560
    },
    "nearestWp": "W_MID_STAIRS_E"
  },
  {
    "node_code": "GF_LAB_2",
    "name": "LAB 2",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 2",
    "x": 75,
    "y": 640,
    "width": 75,
    "height": 85,
    "icon": "cpu",
    "photo": "/images/navigation/computer_lab_2.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 640
    },
    "nearestWp": "W_WEST_LAB2"
  },
  {
    "node_code": "GF_LAB_1",
    "name": "LAB 1",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 1",
    "x": 75,
    "y": 735,
    "width": 75,
    "height": 85,
    "icon": "cpu",
    "photo": "/images/navigation/computer_lab_1.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 730
    },
    "nearestWp": "W_WEST_LAB1"
  },
  {
    "node_code": "GF_EC_HOD_W",
    "name": "CSE Staff Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Computer Science & Engineering Staff Station",
    "x": 175,
    "y": 640,
    "width": 75,
    "height": 85,
    "icon": "users",
    "photo": "/images/navigation/cse_staff_room.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 640
    },
    "nearestWp": "W_WEST_LAB2"
  },
  {
    "node_code": "GF_STORE_ROOM",
    "name": "Store Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Utility",
    "description": "Department Supplies and Hardware Store",
    "x": 175,
    "y": 735,
    "width": 75,
    "height": 85,
    "icon": "package",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 730
    },
    "nearestWp": "W_WEST_LAB1"
  },
  {
    "node_code": "GF_KABADDI_GROUND",
    "name": "Kabaddi Ground",
    "building": "Campus Grounds",
    "floor": "Ground Floor",
    "category": "Sports Ground",
    "description": "Open Kabaddi Arena & Sports Ground",
    "x": 370,
    "y": 685,
    "width": 260,
    "height": 160,
    "icon": "trophy",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Courtyard",
    "door": {
      "x": 370,
      "y": 580
    },
    "nearestWp": "W_MID_GROUND_C"
  },
  {
    "node_code": "GF_EC_HOD_E",
    "name": "E&C HOD Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "HOD Chamber",
    "description": "Electronics & Communication HOD Executive Chamber",
    "x": 550,
    "y": 620,
    "width": 70,
    "height": 45,
    "icon": "award",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 640
    },
    "nearestWp": "W_EAST_OFFICE_TOP"
  },
  {
    "node_code": "GF_STUDENT_WELFARE",
    "name": "CSE HOD Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "HOD Chamber",
    "description": "Computer Science & Engineering HOD Chamber",
    "x": 550,
    "y": 670,
    "width": 70,
    "height": 45,
    "icon": "award",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 640
    },
    "nearestWp": "W_EAST_OFFICE_TOP"
  },
  {
    "node_code": "GF_WORKS_OFFICE",
    "name": "Student Welfare Office",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Office",
    "description": "Student Affairs and Welfare Administration",
    "x": 550,
    "y": 730,
    "width": 70,
    "height": 60,
    "icon": "briefcase",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 730
    },
    "nearestWp": "W_EAST_OFFICE_BOT"
  },
  {
    "node_code": "GF_OFFICE",
    "name": "Office",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Administrative Office",
    "description": "Main College Administrative and Admissions Office",
    "x": 650,
    "y": 700,
    "width": 70,
    "height": 190,
    "icon": "building",
    "photo": "/images/navigation/office.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 680
    },
    "nearestWp": "W_EAST_OFFICE_TOP"
  },
  {
    "node_code": "GF_AIDS",
    "name": "AIDS HOD Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "HOD Chamber",
    "description": "AI & Data Science Department HOD Chamber",
    "x": 155,
    "y": 845,
    "width": 75,
    "height": 65,
    "icon": "award",
    "photo": "/images/navigation/aids_room.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 155,
      "y": 825
    },
    "nearestWp": "W_BOT_AIDS"
  },
  {
    "node_code": "GF_CURRENT_ROOM",
    "name": "Current Room",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Utility",
    "description": "Electrical Distribution and Main Switch Room",
    "x": 245,
    "y": 845,
    "width": 75,
    "height": 65,
    "icon": "zap",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 245,
      "y": 825
    },
    "nearestWp": "W_BOT_CURRENT"
  },
  {
    "node_code": "GF_ENTRANCE_CE",
    "name": "Entrance",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Campus Gate",
    "description": "Main Academic Block Central Porch & Entrance Gate",
    "x": 370,
    "y": 855,
    "width": 85,
    "height": 45,
    "icon": "door",
    "photo": "/images/navigation/entrance_ce.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 370,
      "y": 825
    },
    "nearestWp": "W_BOT_ENTRANCE_INNER"
  },
  {
    "node_code": "GF_STEPS_ENTRANCE",
    "name": "Stairs (Entrance Steps)",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Staircase",
    "description": "Entrance Foyer Staircase to Upper Floors",
    "x": 485,
    "y": 845,
    "width": 45,
    "height": 45,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 485,
      "y": 825
    },
    "nearestWp": "W_BOT_STAIRS"
  },
  {
    "node_code": "GF_PRINCIPAL",
    "name": "Principal Chamber",
    "building": "Main Engineering Block",
    "floor": "Ground Floor",
    "category": "Executive Office",
    "description": "Executive Office of the Principal and Boardroom",
    "x": 575,
    "y": 845,
    "width": 95,
    "height": 65,
    "icon": "shield",
    "photo": "/images/navigation/chamber.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 545,
      "y": 825
    },
    "nearestWp": "W_BOT_PRINCIPAL"
  },
  {
    "node_code": "FF_LIBRARY",
    "name": "Library Block",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Library",
    "description": "Central Library Block, study hall and book collection",
    "x": 90,
    "y": 102,
    "width": 110,
    "height": 95,
    "icon": "library",
    "photo": "/static/images/placeholder_library.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 115,
      "y": 158
    },
    "nearestWp": "W_TOP_LIB"
  },
  {
    "node_code": "FF_BANANA_L",
    "name": "Banana Ground (West)",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-West courtyard",
    "x": 230,
    "y": 102,
    "width": 140,
    "height": 95,
    "icon": "leaf",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 230,
      "y": 158
    },
    "nearestWp": "W_TOP_BANANA_W"
  },
  {
    "node_code": "FF_STEPS_TOP_W",
    "name": "Stairs (Top West Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "North-West Wing Stairs to First Floor",
    "x": 235,
    "y": 158,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 235,
      "y": 158
    },
    "nearestWp": "W_TOP_STAIR_W"
  },
  {
    "node_code": "FF_BANANA_R",
    "name": "Banana Ground (East)",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Sports Ground",
    "description": "Outdoor Banana Plantation and North-East courtyard",
    "x": 400,
    "y": 102,
    "width": 140,
    "height": 95,
    "icon": "leaf",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 400,
      "y": 158
    },
    "nearestWp": "W_TOP_BANANA_E"
  },
  {
    "node_code": "FF_STEPS_TOP_E",
    "name": "Stairs (Top East Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "North-East Wing Stairs to First Floor",
    "x": 485,
    "y": 158,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 485,
      "y": 158
    },
    "nearestWp": "W_TOP_STAIR_E"
  },
  {
    "node_code": "FF_ROOM_108",
    "name": "208",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 108, North East Wing",
    "x": 535,
    "y": 78,
    "width": 90,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 535,
      "y": 158
    },
    "nearestWp": "W_TOP_108_106"
  },
  {
    "node_code": "FF_ROOM_106",
    "name": "206",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 106, Top Corridor East",
    "x": 535,
    "y": 126,
    "width": 90,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 535,
      "y": 158
    },
    "nearestWp": "W_TOP_108_106"
  },
  {
    "node_code": "FF_ROOM_109",
    "name": "209",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 109, Far North East Corner",
    "x": 635,
    "y": 78,
    "width": 70,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 635,
      "y": 158
    },
    "nearestWp": "W_TOP_109_107"
  },
  {
    "node_code": "FF_ROOM_107",
    "name": "207",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 107, North East Corner",
    "x": 635,
    "y": 126,
    "width": 70,
    "height": 48,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Top Corridor",
    "door": {
      "x": 635,
      "y": 158
    },
    "nearestWp": "W_TOP_109_107"
  },
  {
    "node_code": "FF_CAED_LAB",
    "name": "CAED Lab",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Aided Engineering Drawing (CAED) Laboratory",
    "x": 75,
    "y": 245,
    "width": 80,
    "height": 110,
    "icon": "lab",
    "photo": "/static/images/placeholder_lab.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 245
    },
    "nearestWp": "W_WEST_103_CAED"
  },
  {
    "node_code": "FF_ROOM_103",
    "name": "203",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 103, West Wing",
    "x": 165,
    "y": 245,
    "width": 80,
    "height": 110,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 245
    },
    "nearestWp": "W_WEST_103_CAED"
  },
  {
    "node_code": "FF_GROUND_UPPER_W",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 103 and central walkway",
    "x": 275,
    "y": 245,
    "width": 120,
    "height": 110,
    "icon": "sun",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 245
    },
    "nearestWp": "W_CENTER_N_MID"
  },
  {
    "node_code": "FF_GROUND_UPPER_E",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Courtyard",
    "description": "Open courtyard between Room 110/104 and central walkway",
    "x": 465,
    "y": 245,
    "width": 120,
    "height": 110,
    "icon": "sun",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 245
    },
    "nearestWp": "W_CENTER_N_MID"
  },
  {
    "node_code": "FF_ROOM_110",
    "name": "110",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 110, East Corridor Upper",
    "x": 550,
    "y": 215,
    "width": 70,
    "height": 50,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 245
    },
    "nearestWp": "W_EAST_104_110"
  },
  {
    "node_code": "FF_ROOM_104",
    "name": "204",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 104, East Corridor Lower",
    "x": 550,
    "y": 265,
    "width": 70,
    "height": 50,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 245
    },
    "nearestWp": "W_EAST_104_110"
  },
  {
    "node_code": "FF_STAFF_EAST",
    "name": "Staff Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Faculty Staff Room, East Academic Wing",
    "x": 635,
    "y": 215,
    "width": 70,
    "height": 50,
    "icon": "users",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 295
    },
    "nearestWp": "W_EAST_105_STAFF"
  },
  {
    "node_code": "FF_ROOM_105",
    "name": "205",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Lecture Hall 105, East Wing",
    "x": 635,
    "y": 265,
    "width": 70,
    "height": 50,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 295
    },
    "nearestWp": "W_EAST_105_STAFF"
  },
  {
    "node_code": "FF_GIRLS_WASH",
    "name": "Girls Washroom",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Restroom",
    "description": "Female Restroom and Amenities",
    "x": 165,
    "y": 380,
    "width": 65,
    "height": 80,
    "icon": "restroom",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 195,
      "y": 330
    },
    "nearestWp": "W_STAIRS_NW"
  },
  {
    "node_code": "FF_CENTRAL_STAIRS",
    "name": "Central Staircase Complex (Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "Main 4-Wing Central Staircase connecting Ground to First Floor",
    "x": 370,
    "y": 385,
    "width": 260,
    "height": 95,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 330
    },
    "nearestWp": "W_STAIRS_N"
  },
  {
    "node_code": "FF_BOYS_WASH",
    "name": "Boys Washroom",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Restroom",
    "description": "Male Restroom and Amenities",
    "x": 575,
    "y": 380,
    "width": 65,
    "height": 80,
    "icon": "restroom",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 545,
      "y": 330
    },
    "nearestWp": "W_STAIRS_NE"
  },
  {
    "node_code": "FF_PLACEMENT",
    "name": "Placement Office",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Training and Placement Department Office",
    "x": 650,
    "y": 380,
    "width": 70,
    "height": 80,
    "icon": "briefcase",
    "photo": "/images/navigation/office.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 385
    },
    "nearestWp": "W_EAST_PLACEMENT"
  },
  {
    "node_code": "FF_CHEM_ROOM",
    "name": "Chemist-ry Lab",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "General Chemistry Laboratory and experimental desks",
    "x": 75,
    "y": 440,
    "width": 75,
    "height": 70,
    "icon": "flask",
    "photo": "/images/navigation/chemistry_lab.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 440
    },
    "nearestWp": "W_WEST_STAIRS_S"
  },
  {
    "node_code": "FF_CHEM_STAFF",
    "name": "Chemistry Lab",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Chemistry Department Advanced Laboratory and Faculty Station",
    "x": 165,
    "y": 440,
    "width": 75,
    "height": 70,
    "icon": "flask",
    "photo": "/images/navigation/chemistry_staff.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 440
    },
    "nearestWp": "W_WEST_STAIRS_S"
  },
  {
    "node_code": "FF_ROOM_101",
    "name": "201",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Classroom 101, Academic Hall",
    "x": 75,
    "y": 510,
    "width": 75,
    "height": 70,
    "icon": "room",
    "photo": "/images/navigation/room_101.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 490
    },
    "nearestWp": "W_WEST_CHEM_101"
  },
  {
    "node_code": "FF_ROOM_102",
    "name": "202",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Classroom",
    "description": "Classroom 102, Academic Hall",
    "x": 165,
    "y": 510,
    "width": 75,
    "height": 70,
    "icon": "room",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 530
    },
    "nearestWp": "W_WEST_CHEM_101"
  },
  {
    "node_code": "FF_GROUND_MID",
    "name": "Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Courtyard",
    "description": "Central open air courtyard garden",
    "x": 370,
    "y": 490,
    "width": 260,
    "height": 110,
    "icon": "sun",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 370,
      "y": 560
    },
    "nearestWp": "W_MID_GROUND_C"
  },
  {
    "node_code": "FF_LAB_3",
    "name": "LAB 3",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Network and Programming Laboratory 3",
    "x": 565,
    "y": 490,
    "width": 70,
    "height": 110,
    "icon": "code",
    "photo": "/images/navigation/computer_lab_1.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 535,
      "y": 560
    },
    "nearestWp": "W_MID_LAB3"
  },
  {
    "node_code": "FF_SEMINAR",
    "name": "Seminar Welfare",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Auditorium",
    "description": "Seminar and Welfare Hall for college conferences",
    "x": 650,
    "y": 500,
    "width": 70,
    "height": 130,
    "icon": "monitor",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 500
    },
    "nearestWp": "W_EAST_SEMINAR"
  },
  {
    "node_code": "FF_STEPS_MID_W",
    "name": "Stairs (West Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "West Central Corridor flight of steps",
    "x": 235,
    "y": 560,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 235,
      "y": 560
    },
    "nearestWp": "W_MID_STAIRS_W"
  },
  {
    "node_code": "FF_STEPS_MID_E",
    "name": "Stairs (East Corridor Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "East Central Corridor flight of steps",
    "x": 415,
    "y": 560,
    "width": 36,
    "height": 24,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "Central Corridor",
    "door": {
      "x": 415,
      "y": 560
    },
    "nearestWp": "W_MID_STAIRS_E"
  },
  {
    "node_code": "FF_LAB_2",
    "name": "LAB 2",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 2",
    "x": 75,
    "y": 640,
    "width": 75,
    "height": 85,
    "icon": "cpu",
    "photo": "/images/navigation/computer_lab_2.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 640
    },
    "nearestWp": "W_WEST_LAB2"
  },
  {
    "node_code": "FF_LAB_1",
    "name": "LAB 1",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Laboratory",
    "description": "Computer Center Laboratory 1",
    "x": 75,
    "y": 735,
    "width": 75,
    "height": 85,
    "icon": "cpu",
    "photo": "/images/navigation/computer_lab_1.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 115,
      "y": 730
    },
    "nearestWp": "W_WEST_LAB1"
  },
  {
    "node_code": "FF_EC_HOD_W",
    "name": "CSE Staff Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Computer Science & Engineering Staff Station",
    "x": 175,
    "y": 640,
    "width": 75,
    "height": 85,
    "icon": "users",
    "photo": "/images/navigation/cse_staff_room.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 640
    },
    "nearestWp": "W_WEST_LAB2"
  },
  {
    "node_code": "FF_STORE_ROOM",
    "name": "Store Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Utility",
    "description": "Department Supplies and Hardware Store",
    "x": 175,
    "y": 735,
    "width": 75,
    "height": 85,
    "icon": "package",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "West Corridor",
    "door": {
      "x": 125,
      "y": 730
    },
    "nearestWp": "W_WEST_LAB1"
  },
  {
    "node_code": "FF_KABADDI_GROUND",
    "name": "Kabaddi Ground",
    "building": "Campus Grounds",
    "floor": "1st Floor",
    "category": "Sports Ground",
    "description": "Open Kabaddi Arena & Sports Ground",
    "x": 370,
    "y": 685,
    "width": 260,
    "height": 160,
    "icon": "trophy",
    "photo": "/images/navigation/kabaddi_ground.jpg",
    "corridor": "Central Courtyard",
    "door": {
      "x": 370,
      "y": 580
    },
    "nearestWp": "W_MID_GROUND_C"
  },
  {
    "node_code": "FF_EC_HOD_E",
    "name": "E&C HOD Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "HOD Chamber",
    "description": "Electronics & Communication HOD Executive Chamber",
    "x": 550,
    "y": 620,
    "width": 70,
    "height": 45,
    "icon": "award",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 640
    },
    "nearestWp": "W_EAST_OFFICE_TOP"
  },
  {
    "node_code": "FF_STUDENT_WELFARE",
    "name": "CSE HOD Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "HOD Chamber",
    "description": "Computer Science & Engineering HOD Chamber",
    "x": 550,
    "y": 670,
    "width": 70,
    "height": 45,
    "icon": "award",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 640
    },
    "nearestWp": "W_EAST_OFFICE_TOP"
  },
  {
    "node_code": "FF_WORKS_OFFICE",
    "name": "Student Welfare Office",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Office",
    "description": "Student Affairs and Welfare Administration",
    "x": 550,
    "y": 730,
    "width": 70,
    "height": 60,
    "icon": "briefcase",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 730
    },
    "nearestWp": "W_EAST_OFFICE_BOT"
  },
  {
    "node_code": "FF_OFFICE",
    "name": "Office",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Administrative Office",
    "description": "Main College Administrative and Admissions Office",
    "x": 650,
    "y": 700,
    "width": 70,
    "height": 190,
    "icon": "building",
    "photo": "/images/navigation/office.jpg",
    "corridor": "East Corridor",
    "door": {
      "x": 590,
      "y": 680
    },
    "nearestWp": "W_EAST_OFFICE_TOP"
  },
  {
    "node_code": "FF_AIDS",
    "name": "AIDS HOD Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "HOD Chamber",
    "description": "AI & Data Science Department HOD Chamber",
    "x": 155,
    "y": 845,
    "width": 75,
    "height": 65,
    "icon": "award",
    "photo": "/images/navigation/aids_room.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 155,
      "y": 825
    },
    "nearestWp": "W_BOT_AIDS"
  },
  {
    "node_code": "FF_CURRENT_ROOM",
    "name": "Current Room",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Utility",
    "description": "Electrical Distribution and Main Switch Room",
    "x": 245,
    "y": 845,
    "width": 75,
    "height": 65,
    "icon": "zap",
    "photo": "/static/images/placeholder_admin.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 245,
      "y": 825
    },
    "nearestWp": "W_BOT_CURRENT"
  },
  {
    "node_code": "FF_ENTRANCE_CE",
    "name": "Entrance",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Campus Gate",
    "description": "Main Academic Block Central Porch & Entrance Gate",
    "x": 370,
    "y": 855,
    "width": 85,
    "height": 45,
    "icon": "door",
    "photo": "/images/navigation/entrance_ce.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 370,
      "y": 825
    },
    "nearestWp": "W_BOT_ENTRANCE_INNER"
  },
  {
    "node_code": "FF_STEPS_ENTRANCE",
    "name": "Stairs (Entrance Steps)",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Staircase",
    "description": "Entrance Foyer Staircase to Upper Floors",
    "x": 485,
    "y": 845,
    "width": 45,
    "height": 45,
    "icon": "stairs",
    "isStaircase": true,
    "photo": "/images/navigation/lab_near_steps.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 485,
      "y": 825
    },
    "nearestWp": "W_BOT_STAIRS"
  },
  {
    "node_code": "FF_PRINCIPAL",
    "name": "Principal Chamber",
    "building": "Main Engineering Block",
    "floor": "1st Floor",
    "category": "Executive Office",
    "description": "Executive Office of the Principal and Boardroom",
    "x": 575,
    "y": 845,
    "width": 95,
    "height": 65,
    "icon": "shield",
    "photo": "/images/navigation/chamber.jpg",
    "corridor": "South Corridor",
    "door": {
      "x": 545,
      "y": 825
    },
    "nearestWp": "W_BOT_PRINCIPAL"
  }
];

export const CORRIDOR_WAYPOINTS = {
  // Top Corridor (y = 158)
  W_TOP_LIB: { x: 115, y: 158, name: 'Library Corridor' },
  W_TOP_STAIR_W: { x: 235, y: 158, name: 'Top Corridor West Steps' },
  W_TOP_BANANA_W: { x: 300, y: 158, name: 'Banana Ground West Walkway' },
  W_TOP_CENTER: { x: 370, y: 158, name: 'Central Top Crossway' },
  W_TOP_BANANA_E: { x: 440, y: 158, name: 'Banana Ground East Walkway' },
  W_TOP_STAIR_E: { x: 485, y: 158, name: 'Top Corridor East Steps' },
  W_TOP_108_106: { x: 535, y: 158, name: 'Rooms 108/106 Corridor' },
  W_TOP_E_SPINE: { x: 590, y: 158, name: 'North-East Spine Junction' },
  W_TOP_109_107: { x: 645, y: 158, name: 'Rooms 109/107 Corridor' },

  // Center Vertical Hallway between Grounds (x = 370)
  W_CENTER_N_MID: { x: 370, y: 245, name: 'Central Courtyard Walkway' },
  W_CENTER_N_STAIRS: { x: 370, y: 330, name: 'North Central Staircase Entry' },

  // West Corridor Spine (x = 115)
  W_WEST_103_CAED: { x: 115, y: 245, name: 'West Corridor (CAED & 103)' },
  W_WEST_STAIRS_N: { x: 115, y: 330, name: 'West Upper Junction' },
  W_WEST_STAIRS_S: { x: 115, y: 430, name: 'West Mid Junction' },
  W_WEST_CHEM_101: { x: 115, y: 490, name: 'West Corridor (Chemistry & 101)' },
  W_WEST_MID: { x: 115, y: 560, name: 'West Corridor Crossway' },
  W_WEST_LAB2: { x: 115, y: 640, name: 'West Corridor (Lab 2 & CSE Staff)' },
  W_WEST_LAB1: { x: 115, y: 730, name: 'West Corridor (Lab 1 & Store)' },
  W_WEST_BOT: { x: 115, y: 825, name: 'South-West Corner Junction' },

  // East Corridor Spine (x = 590)
  W_EAST_104_110: { x: 590, y: 245, name: 'East Corridor (104 & 110)' },
  W_EAST_105_STAFF: { x: 590, y: 295, name: 'East Corridor (Staff Room & 105)' },
  W_EAST_STAIRS_N: { x: 590, y: 330, name: 'East Upper Junction' },
  W_EAST_PLACEMENT: { x: 590, y: 385, name: 'East Corridor (Placement Office)' },
  W_EAST_STAIRS_S: { x: 590, y: 430, name: 'East Mid Junction' },
  W_EAST_SEMINAR: { x: 590, y: 500, name: 'East Corridor (Seminar Hall)' },
  W_EAST_MID: { x: 590, y: 560, name: 'East Corridor Crossway' },
  W_EAST_OFFICE_TOP: { x: 590, y: 640, name: 'East Corridor (Administrative Wing)' },
  W_EAST_OFFICE_BOT: { x: 590, y: 730, name: 'East Corridor (Main Office)' },
  W_EAST_BOT: { x: 590, y: 825, name: 'South-East Corner Junction' },

  // Central Stairs Wrap-Around Box Corridors:
  W_STAIRS_NW: { x: 205, y: 330, name: 'Girls Washroom Walkway' },
  W_STAIRS_N: { x: 370, y: 330, name: 'Central Staircase North Landing' },
  W_STAIRS_NE: { x: 535, y: 330, name: 'Boys Washroom Walkway' },
  W_STAIRS_W_MID: { x: 205, y: 385, name: 'Staircase West Wing Walkway' },
  W_STAIRS_E_MID: { x: 535, y: 385, name: 'Staircase East Wing Walkway' },
  W_STAIRS_SW: { x: 205, y: 430, name: 'Staircase South-West Corner' },
  W_STAIRS_S: { x: 370, y: 430, name: 'Central Staircase South Landing' },
  W_STAIRS_SE: { x: 535, y: 430, name: 'Staircase South-East Corner' },

  // Middle Corridor (y = 560):
  W_MID_STAIRS_W: { x: 235, y: 560, name: 'Mid-West Corridor Steps' },
  W_MID_GROUND_C: { x: 370, y: 560, name: 'Courtyard Central Crossway' },
  W_MID_STAIRS_E: { x: 415, y: 560, name: 'Mid-East Corridor Steps' },
  W_MID_LAB3: { x: 535, y: 560, name: 'Lab 3 Corridor Entry' },

  // Kabaddi Walkways:
  W_KABADDI_NW: { x: 205, y: 580, name: 'North-West Kabaddi Perimeter' },
  W_KABADDI_NE: { x: 535, y: 580, name: 'North-East Kabaddi Perimeter' },
  W_KABADDI_SW: { x: 205, y: 780, name: 'South-West Kabaddi Perimeter' },
  W_KABADDI_SE: { x: 535, y: 780, name: 'South-East Kabaddi Perimeter' },

  // Bottom Entrance Corridor (y = 825):
  W_BOT_AIDS: { x: 155, y: 825, name: 'AIDS Department Corridor' },
  W_BOT_CURRENT: { x: 245, y: 825, name: 'Current Room Walkway' },
  W_BOT_ENTRANCE_INNER: { x: 370, y: 825, name: 'Main Entrance Foyer' },
  W_BOT_STAIRS: { x: 485, y: 825, name: 'Entrance Foyer Steps' },
  W_BOT_PRINCIPAL: { x: 545, y: 825, name: 'Principal Chamber Walkway' },

  // Outer Entrance Gate (y = 880):
  W_OUTER_ENTRANCE: { x: 370, y: 880, name: 'College Entrance Porch' }
};

export const CORRIDOR_EDGES = [
  // Top Corridor horizontal chain:
  ['W_TOP_LIB', 'W_TOP_STAIR_W'],
  ['W_TOP_STAIR_W', 'W_TOP_BANANA_W'],
  ['W_TOP_BANANA_W', 'W_TOP_CENTER'],
  ['W_TOP_CENTER', 'W_TOP_BANANA_E'],
  ['W_TOP_BANANA_E', 'W_TOP_STAIR_E'],
  ['W_TOP_STAIR_E', 'W_TOP_108_106'],
  ['W_TOP_108_106', 'W_TOP_E_SPINE'],
  ['W_TOP_E_SPINE', 'W_TOP_109_107'],

  // Center Vertical Hallway:
  ['W_TOP_CENTER', 'W_CENTER_N_MID'],
  ['W_CENTER_N_MID', 'W_CENTER_N_STAIRS'],

  // West Spine vertical chain:
  ['W_TOP_LIB', 'W_WEST_103_CAED'],
  ['W_WEST_103_CAED', 'W_WEST_STAIRS_N'],
  ['W_WEST_STAIRS_N', 'W_WEST_STAIRS_S'],
  ['W_WEST_STAIRS_S', 'W_WEST_CHEM_101'],
  ['W_WEST_CHEM_101', 'W_WEST_MID'],
  ['W_WEST_MID', 'W_WEST_LAB2'],
  ['W_WEST_LAB2', 'W_WEST_LAB1'],
  ['W_WEST_LAB1', 'W_WEST_BOT'],

  // East Spine vertical chain:
  ['W_TOP_E_SPINE', 'W_EAST_104_110'],
  ['W_EAST_104_110', 'W_EAST_105_STAFF'],
  ['W_EAST_105_STAFF', 'W_EAST_STAIRS_N'],
  ['W_EAST_STAIRS_N', 'W_EAST_PLACEMENT'],
  ['W_EAST_PLACEMENT', 'W_EAST_STAIRS_S'],
  ['W_EAST_STAIRS_S', 'W_EAST_SEMINAR'],
  ['W_EAST_SEMINAR', 'W_EAST_MID'],
  ['W_EAST_MID', 'W_EAST_OFFICE_TOP'],
  ['W_EAST_OFFICE_TOP', 'W_EAST_OFFICE_BOT'],
  ['W_EAST_OFFICE_BOT', 'W_EAST_BOT'],

  // Central Stairs Box Corridors:
  ['W_WEST_STAIRS_N', 'W_STAIRS_NW'],
  ['W_STAIRS_NW', 'W_STAIRS_N'],
  ['W_STAIRS_N', 'W_STAIRS_NE'],
  ['W_STAIRS_NE', 'W_EAST_STAIRS_N'],
  ['W_CENTER_N_STAIRS', 'W_STAIRS_N'],

  ['W_STAIRS_NW', 'W_STAIRS_W_MID'],
  ['W_STAIRS_W_MID', 'W_STAIRS_SW'],
  ['W_STAIRS_NE', 'W_STAIRS_E_MID'],
  ['W_STAIRS_E_MID', 'W_STAIRS_SE'],

  ['W_WEST_STAIRS_S', 'W_STAIRS_SW'],
  ['W_STAIRS_SW', 'W_STAIRS_S'],
  ['W_STAIRS_S', 'W_STAIRS_SE'],
  ['W_STAIRS_SE', 'W_EAST_STAIRS_S'],

  ['W_STAIRS_SW', 'W_MID_STAIRS_W'],
  ['W_STAIRS_S', 'W_MID_GROUND_C'],
  ['W_STAIRS_SE', 'W_MID_STAIRS_E'],

  // Middle Corridor horizontal chain:
  ['W_WEST_MID', 'W_MID_STAIRS_W'],
  ['W_MID_STAIRS_W', 'W_MID_GROUND_C'],
  ['W_MID_GROUND_C', 'W_MID_STAIRS_E'],
  ['W_MID_STAIRS_E', 'W_MID_LAB3'],
  ['W_MID_LAB3', 'W_EAST_MID'],

  // Kabaddi corridors:
  ['W_MID_STAIRS_W', 'W_KABADDI_NW'],
  ['W_MID_STAIRS_E', 'W_KABADDI_NE'],
  ['W_KABADDI_NW', 'W_WEST_LAB2'],
  ['W_KABADDI_NE', 'W_EAST_OFFICE_TOP'],
  ['W_KABADDI_NW', 'W_KABADDI_SW'],
  ['W_KABADDI_NE', 'W_KABADDI_SE'],
  ['W_KABADDI_SW', 'W_WEST_BOT'],
  ['W_KABADDI_SE', 'W_EAST_BOT'],
  ['W_KABADDI_SW', 'W_BOT_CURRENT'],
  ['W_KABADDI_SE', 'W_BOT_STAIRS'],

  // Bottom Corridor horizontal chain:
  ['W_WEST_BOT', 'W_BOT_AIDS'],
  ['W_BOT_AIDS', 'W_BOT_CURRENT'],
  ['W_BOT_CURRENT', 'W_BOT_ENTRANCE_INNER'],
  ['W_BOT_ENTRANCE_INNER', 'W_BOT_STAIRS'],
  ['W_BOT_STAIRS', 'W_BOT_PRINCIPAL'],
  ['W_BOT_PRINCIPAL', 'W_EAST_BOT'],

  // Entrance Gate:
  ['W_BOT_ENTRANCE_INNER', 'W_OUTER_ENTRANCE']
];

// Build adjacency map for BFS routing
const ADJACENCY = {};
Object.keys(CORRIDOR_WAYPOINTS).forEach(key => {
  ADJACENCY[key] = [];
});
CORRIDOR_EDGES.forEach(([u, v]) => {
  if (ADJACENCY[u] && ADJACENCY[v]) {
    ADJACENCY[u].push(v);
    ADJACENCY[v].push(u);
  }
});

// BFS Shortest Path between two corridor waypoints
export function findCorridorPath(startWp, targetWp) {
  if (!startWp || !targetWp) return [];
  if (startWp === targetWp) return [CORRIDOR_WAYPOINTS[startWp]];

  const queue = [[startWp]];
  const visited = new Set([startWp]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];

    if (current === targetWp) {
      return path.map(wpKey => CORRIDOR_WAYPOINTS[wpKey]);
    }

    const neighbors = ADJACENCY[current] || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }
  return [CORRIDOR_WAYPOINTS[startWp], CORRIDOR_WAYPOINTS[targetWp]];
}

// Simplify collinear points along straight corridors
export function simplifyPoints(points) {
  if (!points || points.length <= 2) return points || [];
  const result = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = result[result.length - 1];
    const curr = points[i];
    const next = points[i + 1];
    const isCollinearX = Math.abs(prev.x - curr.x) < 2 && Math.abs(curr.x - next.x) < 2;
    const isCollinearY = Math.abs(prev.y - curr.y) < 2 && Math.abs(curr.y - next.y) < 2;
    if (!isCollinearX && !isCollinearY) {
      result.push(curr);
    }
  }
  result.push(points[points.length - 1]);
  return result;
}
