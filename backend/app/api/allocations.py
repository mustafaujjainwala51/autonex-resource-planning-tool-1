from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.allocation import Allocation
from app.models.project import Project
from app.schemas.allocation import AllocationCreate, AllocationUpdate, AllocationResponse

router = APIRouter(prefix="/allocations", tags=["Allocations"])


@router.post("", response_model=AllocationResponse)
def create_allocation(data: AllocationCreate, db: Session = Depends(get_db)):
    allocation = Allocation(**data.dict())
    db.add(allocation)
    
    # Update project allocated_employees count
    project = db.query(Project).filter(Project.id == data.project_id).first()
    if project:
        project.allocated_employees = (project.allocated_employees or 0) + 1
    
    db.commit()
    db.refresh(allocation)
    return allocation


@router.get("", response_model=List[AllocationResponse])
def get_allocations(db: Session = Depends(get_db)):
    return db.query(Allocation).all()


@router.put("/{allocation_id}", response_model=AllocationResponse)
def update_allocation(allocation_id: int, data: AllocationUpdate, db: Session = Depends(get_db)):
    allocation = db.query(Allocation).filter(Allocation.id == allocation_id).first()
    
    if not allocation:
        raise HTTPException(status_code=404, detail="Allocation not found")
    
    # If project is changing, update counts
    if data.project_id and data.project_id != allocation.project_id:
        # Decrement old project
        old_project = db.query(Project).filter(Project.id == allocation.project_id).first()
        if old_project and old_project.allocated_employees > 0:
            old_project.allocated_employees -= 1
        
        # Increment new project
        new_project = db.query(Project).filter(Project.id == data.project_id).first()
        if new_project:
            new_project.allocated_employees = (new_project.allocated_employees or 0) + 1
    
    for key, value in data.dict(exclude_unset=True).items():
        setattr(allocation, key, value)
    
    db.commit()
    db.refresh(allocation)
    return allocation


@router.delete("/{allocation_id}")
def delete_allocation(allocation_id: int, db: Session = Depends(get_db)):
    allocation = db.query(Allocation).filter(Allocation.id == allocation_id).first()
    
    if not allocation:
        raise HTTPException(status_code=404, detail="Allocation not found")
    
    # Decrement project allocated_employees count
    project = db.query(Project).filter(Project.id == allocation.project_id).first()
    if project and project.allocated_employees > 0:
        project.allocated_employees -= 1
    
    db.delete(allocation)
    db.commit()
    return {"message": "Allocation removed"}
