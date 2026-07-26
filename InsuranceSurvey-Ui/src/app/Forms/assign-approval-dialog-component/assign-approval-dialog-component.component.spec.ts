import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignApprovalDialogComponentComponent } from './assign-approval-dialog-component.component';

describe('AssignApprovalDialogComponentComponent', () => {
  let component: AssignApprovalDialogComponentComponent;
  let fixture: ComponentFixture<AssignApprovalDialogComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignApprovalDialogComponentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignApprovalDialogComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
