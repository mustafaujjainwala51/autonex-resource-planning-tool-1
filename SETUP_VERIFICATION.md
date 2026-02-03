# 🚀 SETUP & VERIFICATION GUIDE

## ✨ What's Included in This Version

This is the **COMPLETE Autonex system** with ALL features:

1. ✅ **Employee Management Page** - Add, edit, delete employees
2. ✅ **Auto-Calculate Duration** - Duration calculated from dates automatically
3. ✅ **Projects Page** - Full project management
4. ✅ **Allocations Page** - Assign employees to projects with dropdowns
5. ✅ **Leaves Page** - Track employee leaves
6. ✅ **Dashboard** - Overview of everything
7. ✅ **CORS Fixed** - Frontend communicates with backend
8. ✅ **All CRUD Operations** - Everything works!

---

## 📦 Step 1: Extract the ZIP

Extract `AUTONEX_COMPLETE_WITH_EMPLOYEES.zip` to your desired location.

```
Your Folder/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── employee.py    ← ✅ NEW!
│   │   │   ├── project.py
│   │   │   ├── allocation.py
│   │   │   └── leave.py
│   │   ├── api/
│   │   │   ├── employees.py   ← ✅ NEW!
│   │   │   ├── projects.py
│   │   │   ├── allocations.py
│   │   │   └── leaves.py
│   │   └── ...
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── EmployeesPage.jsx  ← ✅ NEW!
    │   │   ├── ProjectsPage.jsx   ← ✅ UPDATED!
    │   │   ├── AllocationsPage.jsx
    │   │   └── ...
    │   └── ...
    └── package.json
```

---

## 🔧 Step 2: Backend Setup

### Option A: First Time Setup

```bash
# 1. Navigate to backend folder
cd backend

# 2. Create virtual environment
python -m venv venv

# 3. Activate virtual environment
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Run backend
uvicorn app.main:app --reload
```

### Option B: If venv Already Exists

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

### ✅ Success Check:

You should see:
```
✅ Using SQLite database: autonex.db
INFO:     Started server process [xxxx]
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
```

**Keep this terminal open!**

---

## 🎨 Step 3: Frontend Setup

### Open a NEW terminal (keep backend running!)

```bash
# 1. Navigate to frontend folder
cd frontend

# 2. Install dependencies (first time only)
npm install

# 3. Run frontend
npm run dev
```

### ✅ Success Check:

You should see:
```
  VITE vX.X.X  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**Keep this terminal open too!**

---

## 🎯 Step 4: Verify All Features

### 1. Open Browser
Go to: **http://localhost:5173**

### 2. Check Navigation Menu (Sidebar)

You should see:
- 📊 Dashboard
- 👥 **Employees** ← NEW!
- 📁 Projects
- 🔧 Allocations
- 📅 Leaves

### 3. Test Employee Management

**a) Click "Employees" in sidebar**
- Should open the Employees page
- Should show empty table or existing employees

**b) Click "+ Add Employee"**
- Modal should appear
- Should see form with fields:
  - Full Name
  - Email
  - Employee Type (dropdown)
  - Hours/Day
  - Hours/Week
  - Productivity Baseline
  - Status
  - Skills

**c) Fill in employee details:**
```
Name: John Doe
Email: john@example.com
Type: Full-Time
Hours/Day: 8
Hours/Week: 40
Productivity: 1.0
Status: Active
Skills: Python, Data Analysis
```

**d) Click "Create"**
- Employee should appear in the table
- Should show employee card with icon
- Should display all details

**✅ If employee appears → Employee Management is working!**

### 4. Test Auto-Calculate Duration

**a) Click "Projects" in sidebar**

**b) Click "+ Add Project"**

**c) Fill in project:**
```
Project Name: Test Project
Client: Test Client
Type: Full
Total Tasks: 100
Time per Task: 2.5
Start Date: 2025-01-10
End Date: 2025-02-10  ← Pick dates here
Priority: High
```

**d) Notice:**
- Below the date fields, you should see a blue info box:
  ```
  Note: Project duration will be calculated automatically 
  based on start and end dates.
  ```

**e) Click "Create"**

**f) Check the table:**
- Duration column should show "5 weeks" and "(32 days)"
- **This is auto-calculated!** 32 days = Feb 10 - Jan 10 + 1

**✅ If duration shows → Auto-calculation is working!**

### 5. Test Allocations with Dropdowns

**a) Click "Allocations" in sidebar**

**b) Click "+ Add Allocation"**

**c) Check the form:**
- **Employee field** → Should be a DROPDOWN (not text input!)
- Should show: "John Doe - Full-Time"
- **Project field** → Should be a DROPDOWN
- Should show: "Test Project"

**d) Create allocation:**
```
Employee: John Doe (select from dropdown)
Project: Test Project (select from dropdown)
Weekly Hours: 40
Weekly Tasks: 16
Productivity: 1.0
Effective Week: 2025-01-10
```

**e) Click "Create"**

**f) Check the table:**
- Should show "John Doe" (not "Employee #1")
- Should show "Test Project" (not "Project #1")

**✅ If names appear → Dropdowns are working!**

---

## 📋 Complete Feature Verification Checklist

### Backend Features:
- [ ] Backend runs without errors
- [ ] SQLite database created (autonex.db file exists)
- [ ] Can access http://localhost:8000/docs
- [ ] Swagger UI shows all endpoints:
  - /employees
  - /projects
  - /allocations
  - /leaves

### Frontend Features:
- [ ] All pages accessible from sidebar
- [ ] **Employees page exists** ✨
- [ ] Can add employees
- [ ] Can edit employees
- [ ] Can delete employees
- [ ] Employee table shows all details
- [ ] **Duration auto-calculates** ✨
- [ ] Projects show duration in weeks/days
- [ ] **Allocation dropdowns work** ✨
- [ ] Employee dropdown shows names
- [ ] Project dropdown shows names
- [ ] Dashboard displays data

---

## 🎨 Visual Confirmation

### Employee Page Should Look Like:

```
┌─────────────────────────────────────────┐
│ Employees              [+ Add Employee] │
├─────────────────────────────────────────┤
│ Employee | Type      | Hours | Skills   │
├─────────────────────────────────────────┤
│ 👤 John  │ Full-Time │ 8h/   │ Python,  │
│    Doe   │           │ day   │ Data...  │
└─────────────────────────────────────────┘
```

### Projects Duration Should Show:

```
┌──────────────────────────────────────┐
│ Duration                             │
├──────────────────────────────────────┤
│ 5 weeks                              │
│ (32 days)                            │
└──────────────────────────────────────┘
```

### Allocations Dropdown Should Look Like:

```
┌─────────────────────────────────┐
│ Employee: [Select employee ▼]   │
│           John Doe - Full-Time  │
│           Jane Smith - Part-Time│
└─────────────────────────────────┘
```

---

## 🐛 Troubleshooting

### Problem 1: "Employees" Not in Sidebar

**Check:**
1. Is frontend running? (npm run dev)
2. Did you extract the latest ZIP?
3. Clear browser cache (Ctrl+Shift+R)

**Fix:**
```bash
cd frontend
npm install
npm run dev
```

### Problem 2: Duration Shows Nothing

**Check:**
1. Did you create a NEW project? (old projects keep old data)
2. Are start and end dates filled in?
3. Is end date after start date?

**Test:**
- Create a brand new project
- Set Start: 2025-01-01
- Set End: 2025-01-31
- Should show: 5 weeks (31 days)

### Problem 3: Dropdowns Show IDs Instead of Names

**Check:**
1. Are employees created? (create employees first!)
2. Are projects created?
3. Refresh the page (F5)

**Fix:**
```bash
# Restart backend
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

### Problem 4: "Email already registered" Error

**Solution:**
- Each employee needs unique email
- Try: john1@example.com, john2@example.com, etc.

### Problem 5: Backend Won't Start

**Check:**
```bash
# Make sure you're in backend folder
cd backend

# Activate venv
venv\Scripts\activate

# Check if you see (venv) in terminal:
(venv) C:\...\backend>

# Try running again
uvicorn app.main:app --reload
```

---

## 🎯 Quick Test Script

Run this to test everything:

### 1. Create Employee
```
Page: Employees
Action: Click "+ Add Employee"
Fill: Name=Test User, Email=test@example.com
Result: Should appear in table
```

### 2. Create Project
```
Page: Projects
Action: Click "+ Add Project"
Fill: Name=Test, Start=2025-01-01, End=2025-01-15
Result: Should show "3 weeks (15 days)"
```

### 3. Create Allocation
```
Page: Allocations
Action: Click "+ Add Allocation"
Select: Test User, Test project
Result: Should show names, not IDs
```

If all 3 work → **Everything is working!** ✅

---

## 📊 Sample Data to Test With

### Employee 1:
```
Name: Alice Johnson
Email: alice@example.com
Type: Full-Time
Hours/Day: 8
Hours/Week: 40
Skills: Python, Machine Learning
Productivity: 1.2
Status: Active
```

### Employee 2:
```
Name: Bob Smith
Email: bob@example.com
Type: Part-Time
Hours/Day: 4
Hours/Week: 20
Skills: Data Analysis, SQL
Productivity: 1.0
Status: Active
```

### Project 1:
```
Name: AI Model Training
Client: TechCorp
Type: Full
Total Tasks: 200
Time/Task: 3.5
Start: 2025-01-15
End: 2025-03-15
Priority: Critical
Skills: Python, Machine Learning
→ Duration: 9 weeks (60 days) - AUTO!
```

### Project 2:
```
Name: Data Migration
Client: DataCo
Type: PoC
Total Tasks: 50
Time/Task: 2.0
Start: 2025-02-01
End: 2025-02-14
Priority: High
Skills: SQL, Data Analysis
→ Duration: 2 weeks (14 days) - AUTO!
```

---

## 🎉 Success Indicators

You know everything is working when:

✅ Sidebar has 5 menu items (Dashboard, Employees, Projects, Allocations, Leaves)
✅ Employees page opens and shows table
✅ Can add/edit/delete employees
✅ Project duration calculates automatically (no manual input needed)
✅ Duration shows as "X weeks (Y days)"
✅ Allocation form has dropdowns (not text inputs)
✅ Dropdowns show actual names (not IDs)
✅ All CRUD operations work without errors

---

## 📝 File Structure Verification

To confirm you have all files:

```bash
# Check backend has employee files
ls backend/app/models/employee.py
ls backend/app/api/employees.py
ls backend/app/schemas/employee.py

# Check frontend has employee page
ls frontend/src/pages/EmployeesPage.jsx

# All should exist!
```

---

## 🆘 Still Having Issues?

### Check Backend Terminal:
Look for errors like:
- ❌ ModuleNotFoundError → Reinstall: `pip install -r requirements.txt`
- ❌ Port in use → Use different port: `--port 8001`
- ❌ Database error → Delete autonex.db and restart

### Check Frontend Terminal:
Look for errors like:
- ❌ npm errors → Delete node_modules, run `npm install` again
- ❌ Port in use → Change port in vite.config.js
- ❌ Build errors → Clear cache: `npm run dev -- --force`

### Check Browser Console (F12):
- Should be NO red errors
- Network tab should show successful API calls (200 status)

---

## 💡 Pro Tips

1. **Create employees FIRST** before creating allocations
2. **Project duration updates automatically** - no manual entry needed
3. **Use unique emails** for each employee
4. **Start date must be before end date** for duration to calculate
5. **Keep both terminals running** while using the app

---

## 🎊 You're All Set!

If you can:
- ✅ See "Employees" in sidebar
- ✅ Create employees and see them in table
- ✅ See auto-calculated duration in projects
- ✅ Use dropdowns in allocations

**Then EVERYTHING is working perfectly!** 🎉

Enjoy using your complete Autonex system! 🚀
