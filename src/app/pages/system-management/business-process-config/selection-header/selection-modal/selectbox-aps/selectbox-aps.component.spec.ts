import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxApsComponent } from './selectbox-aps.component';

describe('SelectboxApsComponent', () => {
  let component: SelectboxApsComponent;
  let fixture: ComponentFixture<SelectboxApsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxApsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxApsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
