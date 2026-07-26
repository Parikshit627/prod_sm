import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MotorDashboardComponent } from './motor-dashboard.component';

describe('MotorDashboardComponent', () => {
  let component: MotorDashboardComponent;
  let fixture: ComponentFixture<MotorDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MotorDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MotorDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
