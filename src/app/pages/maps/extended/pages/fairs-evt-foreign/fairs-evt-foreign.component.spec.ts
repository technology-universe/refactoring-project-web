import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FairsEvtForeignComponent } from './fairs-evt-foreign.component';

describe('FairsEvtForeignComponent', () => {
  let component: FairsEvtForeignComponent;
  let fixture: ComponentFixture<FairsEvtForeignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FairsEvtForeignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FairsEvtForeignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
