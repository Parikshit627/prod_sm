import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'app-rich-text-editor',
  templateUrl: './rich-text-editor.component.html',
  styleUrls: ['./rich-text-editor.component.scss']
})
export class RichTextEditorComponent implements AfterViewInit {
  @ViewChild('editor', { static: true }) editorRef!: ElementRef<HTMLDivElement>;

  // --- Component State ---
  showToolbar = true;

  // --- Inputs & Outputs ---
  // Updated: Added the dummy text formatted as HTML string
  @Input() content = `
    <h3>survey inspection details:</h3>
    <p>As per the instructions received by us on dated <strong>19/08/2025</strong> from <strong>UNITED INDIA INSURANCE COMPANY LTD., OD HUB JAIPUR</strong>, NBCC Centre, Jyoti Nagar, Jaipur, RJ, the undersigned visited the said repairer facility known as <strong>M/S RAJESH INDUSTRIES</strong> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <strong>18/08/2025</strong>. Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any. A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss. Preliminary observations are outlined as follows:</p>

    <h4>Observation And Findings:</h4>
    <ul>
      <li>We have acknowledged only those losses directly attributable to an unforeseen, fortuitous incident.</li>
      <li><strong>Parts not allowed</strong> are either undamaged (safe) or inconsistent with the reported cause and nature of the loss.</li>
      <li>The insured’s narration regarding the cause of the loss appeared both genuine and reliable.</li>
      <li>We verified the particulars of the <strong>R.C., D.L., Policy, and C-Form</strong>, and found all documents to be in proper order.</li>
      <li><strong>Claim Sr. No. [1]:</strong> As per previous records, only fresh losses are permissible and have been allowed.</li>
    </ul>

    <h4>Notes:</h4>
    <ul>
      <li>Vehicle Re-inspected by undersigned & photographs of same attached with report.</li>
      <li>If Painting allowed, is as per the guidelines of the insurance and regular market practice.</li>
      <li>Bills of repair/replacement checked & enclosed herewith alongwith receipt.</li>
      <li>The loss faced by insured vehicle was arisen proximately caused by Insured peril.</li>
      <li>None of the exclusions under Insurance found involved.</li>
      <li>Salvage is the property of the insurance co. or depends on the decision of the company.</li>
    </ul>

    <h4>CONCLUDING REMARK:</h4>
    <p>Thus, based on the foregoing assessment, we recommend that the claim be settled—subject to your final approval and indemnity in strict accordance with the terms and conditions of the policy. This report is issued without prejudice or bias. We reserve the right to amend or correct any unintentional errors or omissions.</p>
  `;

  @Output() contentChange = new EventEmitter<string>();

  ngAfterViewInit(): void {
    // Set initial content and enable modern CSS styling
    this.editorRef.nativeElement.innerHTML = this.content || '';
    
    // Ensure the command is supported before execution to prevent console warnings
    if (document.queryCommandSupported('styleWithCSS')) {
      document.execCommand('styleWithCSS', false);
    }
    
    // Focus the editor so the user can start editing immediately
    this.editorRef.nativeElement.focus();
  }

  // ... (Rest of your existing methods: executeCommand, handleInput, etc.)
  
  executeCommand(command: string, value: string | null = null): void {
    this.editorRef.nativeElement.focus();
    document.execCommand(command, false, value || undefined);
  }

  handleInput(event: Event): void {
    const target = event.target as HTMLDivElement;
    this.contentChange.emit(target.innerHTML);
  }

  toggleToolbar(): void {
    this.showToolbar = !this.showToolbar;
  }

  insertList(ordered = false): void {
    this.executeCommand(ordered ? 'insertOrderedList' : 'insertUnorderedList');
  }

  insertLink(): void {
    const url = prompt('Enter the URL:');
    if (url) this.executeCommand('createLink', url);
  }

  insertImage(): void {
    const url = prompt('Enter the image URL:');
    if (url) this.executeCommand('insertImage', url);
  }

  insertHorizontalRule(): void {
    this.executeCommand('insertHorizontalRule');
  }

  clearFormatting(): void {
    this.executeCommand('removeFormat');
    this.executeCommand('formatBlock', 'p');
  }

  onFormatBlockChange(event: Event): void {
    this.executeCommand('formatBlock', (event.target as HTMLSelectElement).value);
  }

  onFontNameChange(event: Event): void {
    this.executeCommand('fontName', (event.target as HTMLSelectElement).value);
  }

  onFontSizeChange(event: Event): void {
    this.executeCommand('fontSize', (event.target as HTMLSelectElement).value);
  }

  onTextColorChange(event: Event): void {
    this.executeCommand('foreColor', (event.target as HTMLInputElement).value);
  }

  onHighlightColorChange(event: Event): void {
    this.executeCommand('hiliteColor', (event.target as HTMLInputElement).value);
  }
}