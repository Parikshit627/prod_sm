import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatuspannelComponent } from './statuspannel.component';

describe('StatuspannelComponent', () => {
  let component: StatuspannelComponent;
  let fixture: ComponentFixture<StatuspannelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StatuspannelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatuspannelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
