import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-credit-history',
  templateUrl: './credit-history.component.html',
  styleUrls: ['./credit-history.component.scss'],

})
export class CreditHistoryComponent implements OnInit {

  creditHistory: any[] = [];
  currentAvailableCredit: number = 0;
  apiConstant = API_PATH;
    companyGenId: any;


  constructor(private service: CommonService) {}

  ngOnInit(): void {

    const userName = localStorage.getItem('userName') || '';
 this.companyGenId = localStorage.getItem('companyGenId');

    this.getCreditData(this.companyGenId);
  }

  getCreditData(userName: string) {

    this.service
      .getService(this.apiConstant.Get_Credit_History + userName)
      .subscribe({

        next: (res: any) => {

  this.creditHistory = (res.data || []).sort(
    (a: any, b: any) =>
      new Date(b.createdDate).getTime() -
      new Date(a.createdDate).getTime()
  );

  this.currentAvailableCredit = this.creditHistory.reduce(
    (total, item) =>
      total +
      (item.assignedCredit || 0) -
      (item.usedCredit || 0),
    0
  );

},
        error: (err) => {
          console.error(err);
        }

      });
  }
  formatDate(date: string): string {

  const d = new Date(date);

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
}
// getAvailableCredit(index: number): number {

//   let balance = 0;

//   for (
//     let i = this.creditHistory.length - 1;
//     i >= index;
//     i--
//   ) {

//     balance += this.creditHistory[i].assignedCredit || 0;

//     balance -= this.creditHistory[i].usedCredit || 0;
//   }

//   return balance;
// }
}