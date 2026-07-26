import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaunchingpageComponent } from './launchingpage.component';

describe('LaunchingpageComponent', () => {
  let component: LaunchingpageComponent;
  let fixture: ComponentFixture<LaunchingpageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LaunchingpageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LaunchingpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
