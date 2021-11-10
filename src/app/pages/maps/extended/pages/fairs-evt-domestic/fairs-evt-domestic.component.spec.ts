import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FairsEvtDomesticComponent } from './fairs-evt-domestic.component';

describe('FairsEvtDomesticComponent', () => {
  let component: FairsEvtDomesticComponent;
  let fixture: ComponentFixture<FairsEvtDomesticComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FairsEvtDomesticComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FairsEvtDomesticComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
