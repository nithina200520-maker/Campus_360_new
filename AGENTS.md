# Smart Campus 360 - Agent Guidelines & Rules

## Server Execution Constraint (Strict)
1. **Never auto-run background servers**:
   - Do **NOT** automatically execute `python run.py`, start dev servers, or launch background daemon processes upon opening the IDE, wake-up notices, or system restarts.
   - Do **NOT** trigger permission prompts to run development servers on startup or resume.

2. **User-Controlled Execution**:
   - The user will run `python run.py` manually in their terminal whenever they want to start the project:
     ```powershell
     python run.py
     ```
   - Only during that manual execution should the services run and be restored at:
     - Frontend: http://localhost:5173/
     - Module API: http://localhost:5001/
     - Shared Auth: http://localhost:5000/
