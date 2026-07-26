/**
 * Letterhead Data Structure
 * This represents the data structure that would be received from the backend API
 * containing the letterhead HTML content
 */

export interface LetterheadData {
  success: boolean;
  data: {
    letterheadHtml: string;
    referenceNo: string;
    date: string;
  };
}

/**
 * Sample Letterhead JSON Response
 * This simulates what the backend API would return
 */
export const letterheadJsonData: LetterheadData = {
  success: true,
  data: {
    letterheadHtml: `<!-- Primary Letterhead -->
<div class="letterhead" style="box-sizing: border-box; width: 176mm; max-width: 100%; padding: 8px 0px 12px 0px; min-height: 192px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.1; background: #ffffff; background-color: #ffffff; display: block; position: relative; overflow: visible; margin: 0;">
  <div style="box-sizing: border-box; display: flex; flex-direction: row; justify-content: space-between; align-items: stretch; width: 100%; margin: 0; padding: 0;">
    <!-- Left Side - Company Info (Lines 1-7) -->
    <div style="box-sizing: border-box; display: block; flex: 1 1 auto; padding: 0px 10px 0px 0px; max-width: calc(100% - 280px); overflow: visible;">
      <!-- Line 1 - Company/User Name -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 28px; font-weight: 700; color: #003366; letter-spacing: 0.5px; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        COMPANY_NAME
      </div>
      
      <!-- Line 2 - Suffix -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 16px; color: #333333; font-weight: 600; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Surveyor & Loss Assessor
      </div>
      
      <!-- Line 3 - Departments -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; color: #666666; font-weight: 500; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        MISCELLANEOUS
      </div>
      
      <!-- Line 4 - IRDA License -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #666666; font-weight: 400; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        432432 Validity: December 9, 2025
      </div>
      
      <!-- Line 5 - Address -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #666666; font-weight: 400; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar
      </div>
      
      <!-- Line 6 - Phone Numbers -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #666666; font-weight: 400; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Mob: +918448601233
      </div>
      
      <!-- Line 7 - Email -->
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #003366; font-weight: 500; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Email: atazir2018@gmail.com
      </div>
    </div>
    
    <!-- Right Side - Website, QR Code, Logo -->
    <div style="box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-end; justify-content: flex-start; width: 280px; min-width: 280px; max-width: 280px; flex-shrink: 0; margin: 0; padding: 0;">
      <!-- Website -->
      <div style="box-sizing: border-box; display: block; width: 100%; margin: 0px 0px 4px 0px; padding: 0;">
        <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 18px; font-weight: 700; color: #003366; letter-spacing: 0.5px; text-align: right; margin: 0; padding: 0; background: none; border: none;">
          www.yourwebsite.com
        </div>
      </div>
      
      <!-- QR Code and Logo Container -->
      <div style="box-sizing: border-box; display: flex; flex-direction: row; gap: 10px; align-items: flex-start; justify-content: flex-end; margin: 0; padding: 0;">
        <!-- QR Code placeholder -->
        <div style="box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 130px; height: 130px; min-width: 130px; min-height: 130px; background: #fafafa; background-color: #fafafa; border: 1px solid #d0d0d0; border-radius: 4px; margin: 0; padding: 0; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <span style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #999999; font-size: 10px; font-weight: 400; text-align: center; margin: 0; padding: 0; background: none; border: none; line-height: 1.4;">QR Code<br />(130x130px)</span>
        </div>
        
        <!-- Logo placeholder -->
        <div style="box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 130px; height: 130px; min-width: 130px; min-height: 130px; margin: 0; padding: 0; overflow: hidden;">
          <span style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #999999; font-size: 10px; font-weight: 400; text-align: center; margin: 0; padding: 0; background: none; border: none; line-height: 1.4;">Company Logo<br />(130x130px)</span>
        </div>
      </div>
    </div>
  </div>
  


</div>`,
    referenceNo: 'T/NIA/02092024/1',
    date: '24/12/2025',
  },
};

/**
 * Sample Letterhead with different company details
 */
export const letterheadJsonDataAlternate: LetterheadData = {
  success: true,
  data: {
    letterheadHtml: `<!-- Alternate Letterhead -->
<div class="letterhead" style="box-sizing: border-box; width: 176mm; max-width: 100%; padding: 8px 0px 12px 0px; min-height: 192px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.1; background: #ffffff; background-color: #ffffff; display: block; position: relative; overflow: visible; margin: 0;">
  <div style="box-sizing: border-box; display: flex; flex-direction: row; justify-content: space-between; align-items: stretch; width: 100%; margin: 0; padding: 0;">
    <div style="box-sizing: border-box; display: block; flex: 1 1 auto; padding: 0px 10px 0px 0px; max-width: calc(100% - 280px); overflow: visible;">
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 28px; font-weight: 700; color: #003366; letter-spacing: 0.5px; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Professional Survey Services
      </div>
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 16px; color: #333333; font-weight: 600; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Certified Loss Assessor
      </div>
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; color: #666666; font-weight: 500; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        MARINE | FIRE | MISCELLANEOUS
      </div>
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #666666; font-weight: 400; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        IRDA License: 987654 Validity: March 31, 2026
      </div>
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #666666; font-weight: 400; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Office: 45, Industrial Area, Sector 62, Noida-201309
      </div>
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #666666; font-weight: 400; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Tel: +91-120-4567890 | Mob: +91-9876543210
      </div>
      <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; color: #003366; font-weight: 500; line-height: 1.1; margin: 0; padding: 0; text-align: left; white-space: normal; word-wrap: break-word; overflow-wrap: break-word; background: none; border: none;">
        Email: contact@professionalsurvey.com
      </div>
    </div>
    <div style="box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-end; justify-content: flex-start; width: 280px; min-width: 280px; max-width: 280px; flex-shrink: 0; margin: 0; padding: 0;">
      <div style="box-sizing: border-box; display: block; width: 100%; margin: 0px 0px 4px 0px; padding: 0;">
        <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 18px; font-weight: 700; color: #003366; letter-spacing: 0.5px; text-align: right; margin: 0; padding: 0; background: none; border: none;">
          www.professionalsurvey.com
        </div>
      </div>
      <div style="box-sizing: border-box; display: flex; flex-direction: row; gap: 10px; align-items: flex-start; justify-content: flex-end; margin: 0; padding: 0;">
        <div style="box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 130px; height: 130px; min-width: 130px; min-height: 130px; background: #fafafa; background-color: #fafafa; border: 1px solid #d0d0d0; border-radius: 4px; margin: 0; padding: 0; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <span style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #999999; font-size: 10px; font-weight: 400; text-align: center; margin: 0; padding: 0; background: none; border: none; line-height: 1.4;">QR Code<br />(130x130px)</span>
        </div>
        <div style="box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 130px; height: 130px; min-width: 130px; min-height: 130px; margin: 0; padding: 0; overflow: hidden;">
          <span style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #999999; font-size: 10px; font-weight: 400; text-align: center; margin: 0; padding: 0; background: none; border: none; line-height: 1.4;">Company Logo<br />(130x130px)</span>
        </div>
      </div>
    </div>
  </div>
  <div style="box-sizing: border-box; display: block; width: 100%; height: 3px; background: #003366; background-color: #003366; border: none; margin: 2px 0px 0px 0px; padding: 0;"></div>
  <div style="box-sizing: border-box; display: flex; flex-direction: row; justify-content: space-between; align-items: center; width: 100%; margin: 2px 0px 0px 0px; padding: 0;">
    <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; color: #333333; font-weight: 600; text-align: left; margin: 0; padding: 0; background: none; border: none;">
      Ref. No.: PS/MISC/2024/456
    </div>
    <div style="box-sizing: border-box; display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 14px; color: #333333; font-weight: 600; text-align: right; margin: 0; padding: 0; background: none; border: none;">
      Dated: 24/12/2025
    </div>
  </div>
</div>`,
    referenceNo: 'PS/MISC/2024/456',
    date: '24/12/2025',
  },
};

export default letterheadJsonData;