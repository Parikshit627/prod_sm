import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VechileStatusComponent } from './vechile-status.component';

describe('VechileStatusComponent', () => {
  let component: VechileStatusComponent;
  let fixture: ComponentFixture<VechileStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VechileStatusComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VechileStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
