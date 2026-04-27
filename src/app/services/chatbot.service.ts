import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../core/api.config';

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  constructor(private http: HttpClient) {}

  ask(question: string, products: any[]): Promise<string> {
    const context = products.slice(0, 20).map(p => {
      let productInfo = `${p.name} — ${p.category?.name || 'General'} — ${p.price} DT`;
      
      if (p.description) {
        productInfo += ` — ${p.description}`;
      }
      
      if (p.isBio) {
        productInfo += ` — 🌱 Bio Certified`;
      }

      const benefits = this.getBenefits(p.name);
      if (benefits) {
        productInfo += ` — Benefits: ${benefits}`;
      }

      return productInfo;
    }).join('\n');

    const prompt = `You are a strict and helpful assistant for AgriHub, a Tunisian agricultural marketplace.

IMPORTANT RULES:
- You can ONLY recommend products from the list below
- If a product is not in the list, say clearly: "This product is not available on AgriHub"
- When a customer asks for a specific use case (e.g., hair loss, skin care, energy), suggest products that match that use case
- Provide specific, actionable recommendations

Available products:
${context}

Answer the buyer's question concisely and helpfully in the same language they use (French or English).
- If asked about a specific product, give details and benefits
- If asked for recommendations or solutions, suggest the most relevant products with explanations
- Be honest about what each product can do

Buyer question: ${question}`;

    return this.http.post<any>(
      `${API_BASE_URL}/marketplace/ai/chat`,
      { prompt }
    ).toPromise().then((data: any) =>
      data.choices?.[0]?.message?.content || 'Sorry, I could not answer that.'
    );
  }

  private getBenefits(productName: string): string {
    const benefitsMap: { [key: string]: string } = {
      'Rosemary Oil': 'Hair growth, scalp stimulation, prevents hair loss, hair care treatment',
      'Olive Oil': 'Heart health, antioxidants, cooking, skin care, nutrition',
      'Honey': 'Energy boost, immunity, wound healing, cough relief, skincare',
      'Argan Oil': 'Skin moisturizing, anti-aging, hair conditioning, nail care',
      'Dates': 'Natural energy, fiber, digestive health, mineral rich',
      'Pomegranate': 'Antioxidants, heart health, immune boost, anti-inflammatory',
      // Ajoute d'autres produits selon ta liste
    };

    const key = Object.keys(benefitsMap).find(k =>
      productName.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(productName.toLowerCase())
    );

    return key ? benefitsMap[key] : '';
  }
}