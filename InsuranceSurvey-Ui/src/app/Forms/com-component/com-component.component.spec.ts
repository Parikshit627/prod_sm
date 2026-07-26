import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComComponentComponent } from './com-component.component';

describe('ComComponentComponent', () => {
  let component: ComComponentComponent;
  let fixture: ComponentFixture<ComComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComComponentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
