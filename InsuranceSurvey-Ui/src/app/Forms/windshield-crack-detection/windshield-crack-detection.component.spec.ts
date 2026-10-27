import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WindshieldCrackDetectionComponent } from './windshield-crack-detection.component';

describe('WindshieldCrackDetectionComponent', () => {
  let component: WindshieldCrackDetectionComponent;
  let fixture: ComponentFixture<WindshieldCrackDetectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WindshieldCrackDetectionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WindshieldCrackDetectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
