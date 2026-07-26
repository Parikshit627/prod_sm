import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-faq-landing',
  templateUrl: './faq-landing.component.html',
  styleUrls: ['./faq-landing.component.scss']
})
export class FaqLandingComponent {
  constructor(private fb: FormBuilder, private route: Router,) {

  }
  faqs = [
    {
      question: 'Product Overview',
      answer: 'Survey Master offers a complete suite for managing surveys and claims efficiently. Our software is designed to streamline processes, ensuring accuracy and speed. With features like real-time analytics and offline capabilities, you can work seamlessly anytime, anywhere.'
    },
    {
      question: 'User Benefits',
      answer: 'Users benefit from intuitive navigation and customizable options tailored to their needs. The mobile app allows for on-the-go data collection, ensuring you never miss a moment. Experience enhanced collaboration with team features that keep everyone aligned.'
    },
    {
      question: 'Pricing Plans',
      answer: 'Choose from flexible pricing plans that suit businesses of all sizes. Whether you are just starting or looking for enterprise solutions, we have a plan for you. All plans come with a 30-day money-back guarantee, ensuring your satisfaction.'
    },
    {
      question: 'Support Options',
      answer: 'Our dedicated support team is available 24/7 to assist you with any inquiries. We provide extensive resources, including tutorials and FAQs, to help you maximize your experience. Join our community for tips and best practices.'
    },
    {
      question: 'Security Features',
      answer: 'Security is our top priority, with robust measures to protect your data. Our platform is compliant with industry standards, ensuring your information is safe. Trust us to keep your surveys and claims secure.'
    },
    {
      question: 'Integration Options',
      answer: 'Survey Master easily integrates with your existing tools and systems. Enhance your workflow by connecting with popular applications. Our API allows for seamless data transfer and management.'
    },
    {
      question: 'Customer Testimonials',
      answer: 'Hear from our satisfied customers who have transformed their survey processes. Our software has helped businesses achieve remarkable efficiency and accuracy. Join the ranks of successful users who trust Survey Master.'
    },
    {
      question: 'Get Started',
      answer: 'Ready to elevate your survey management? Sign up today for a free trial and experience the difference. Let us help you streamline your operations and achieve your goals.'
    }
  ];
  searchQuery: string = '';
  activeFAQIndex: number | null = null;
  currentIndex = 0;
  get filteredFAQs() {
    if (!this.searchQuery) {
      return this.faqs;
    }
    return this.faqs.filter(faq => 
      faq.question.toLowerCase().includes(this.searchQuery.toLowerCase()) || 
      faq.answer.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }
  toggleFAQ(index: number): void {
    this.activeFAQIndex = this.activeFAQIndex === index ? null : index;
  }
}
