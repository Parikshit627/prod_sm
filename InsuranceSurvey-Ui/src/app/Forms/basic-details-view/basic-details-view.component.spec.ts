import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BasicDetailsViewComponent } from './basic-details-view.component';

describe('BasicDetailsViewComponent', () => {
  let component: BasicDetailsViewComponent;
  let fixture: ComponentFixture<BasicDetailsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BasicDetailsViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BasicDetailsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
