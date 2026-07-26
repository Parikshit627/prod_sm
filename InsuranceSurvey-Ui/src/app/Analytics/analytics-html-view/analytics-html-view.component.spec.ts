import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalyticsHtmlViewComponent } from './analytics-html-view.component';

describe('AnalyticsHtmlViewComponent', () => {
  let component: AnalyticsHtmlViewComponent;
  let fixture: ComponentFixture<AnalyticsHtmlViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnalyticsHtmlViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnalyticsHtmlViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
