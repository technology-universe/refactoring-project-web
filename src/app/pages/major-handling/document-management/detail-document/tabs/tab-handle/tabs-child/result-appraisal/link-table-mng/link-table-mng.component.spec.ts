import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkTableMngForDocComponent } from './link-table-mng.component';

describe('LinkTableMngComponent', () => {
  let component: LinkTableMngForDocComponent;
  let fixture: ComponentFixture<LinkTableMngForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LinkTableMngForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkTableMngForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
