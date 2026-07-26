import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms'; // <--- 1. Import FormsModule
import { AssessmentSmComponent } from './assessment-sm.component';
import { CommonService } from 'src/app/service/common.service';
import { of } from 'rxjs';

// Basic mock to prevent ngOnInit errors
class MockCommonService {
  getService2() { return of({ data: {} }); }
  postService() { return of({ data: {} }); }
}

describe('AssessmentSmComponent', () => {
  let component: AssessmentSmComponent;
  let fixture: ComponentFixture<AssessmentSmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssessmentSmComponent ],
      imports: [ 
        HttpClientTestingModule,
        FormsModule // <--- 2. Add to imports array
      ], 
      providers: [
        { provide: CommonService, useClass: MockCommonService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssessmentSmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});