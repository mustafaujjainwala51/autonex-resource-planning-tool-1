from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, List
from collections import defaultdict

from app.db.database import get_db
from app.models.employee import Employee
from app.models.allocation import Allocation

router = APIRouter(prefix="/skills", tags=["Skills"])


@router.get("/summary")
def get_skills_summary(db: Session = Depends(get_db)) -> Dict:
    """
    Get manpower summary by skill.
    Returns total employees, allocated count, and available count per skill.
    """
    # Get all active employees
    employees = db.query(Employee).filter(Employee.status == "active").all()
    
    # Get all allocations
    allocations = db.query(Allocation).all()
    allocated_employee_ids = {a.employee_id for a in allocations}
    
    # Build skill summary
    skill_summary = defaultdict(lambda: {"total": 0, "allocated": 0, "available": 0, "employees": []})
    
    for emp in employees:
        if emp.skills:
            for skill in emp.skills:
                skill_lower = skill.lower().strip()
                skill_summary[skill_lower]["total"] += 1
                skill_summary[skill_lower]["employees"].append({
                    "id": emp.id,
                    "name": emp.name,
                    "allocated": emp.id in allocated_employee_ids
                })
                
                if emp.id in allocated_employee_ids:
                    skill_summary[skill_lower]["allocated"] += 1
                else:
                    skill_summary[skill_lower]["available"] += 1
    
    return {
        "skills": dict(skill_summary),
        "total_active_employees": len(employees),
        "total_allocated": len(allocated_employee_ids),
        "total_available": len(employees) - len([e for e in employees if e.id in allocated_employee_ids])
    }


@router.get("/{skill}/employees")
def get_employees_by_skill(skill: str, db: Session = Depends(get_db)) -> List[Dict]:
    """
    Get all employees with a specific skill.
    """
    employees = db.query(Employee).filter(Employee.status == "active").all()
    allocations = db.query(Allocation).all()
    allocated_employee_ids = {a.employee_id for a in allocations}
    
    matching = []
    for emp in employees:
        if emp.skills:
            for emp_skill in emp.skills:
                if skill.lower() in emp_skill.lower():
                    matching.append({
                        "id": emp.id,
                        "name": emp.name,
                        "email": emp.email,
                        "skills": emp.skills,
                        "allocated": emp.id in allocated_employee_ids,
                        "weekly_availability": emp.weekly_availability
                    })
                    break
    
    return matching
