import { Component, OnInit } from '@angular/core';

interface Invoice {
    id: string;
    client: string;
    nit: string;
    amount: number;
    date: string;
    status: 'success' | 'cancelled' | 'invalid' | 'pending' | 'retry';
    error: string | null;
    attempts: number;
}

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
    title = 'front-monitor-fe';
    invoices: Invoice[] = [];
    filteredInvoices: Invoice[] = [];
    selectedInvoices: string[] = [];
    selectedStatus = 'all';
    searchTerm = '';

    statuses: any = {
        success: { label: 'Recibida', color: 'text-green-600', bg: 'bg-green-50', icon: 'check-circle' },
        cancelled: { label: 'Anulada', color: 'text-gray-600', bg: 'bg-gray-50', icon: 'x-circle' },
        invalid: { label: 'Inválida', color: 'text-red-600', bg: 'bg-red-50', icon: 'alert-triangle' },
        pending: { label: 'Pendiente', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: 'clock' },
        retry: { label: 'Reimpulsar', color: 'text-blue-600', bg: 'bg-blue-50', icon: 'refresh-cw' }
    };

    // Note: We will use these keys in the template to render SVG icons or use an icon library.
    // For simplicity, we can embed SVGs in the template or use a property.
    // The original code had HTML strings in 'icons' object. In Angular, we can use *ngIf or similar.
    // Or better, just put the SVGs in the template.

    stats = {
        total: 0,
        success: 0,
        invalid: 0,
        cancelled: 0,
        pending: 0,
        retry: 0
    };

    certificateInfo: { name: string; expiry: string } | null = null;

    ngOnInit(): void {
        this.initData();
        this.filterInvoices();
    }

    // Simulate certificate upload
    onCertificateSelected(event: any) {
        const file = event.target.files[0];
        if (file) {
            // Simulate processing
            setTimeout(() => {
                this.certificateInfo = {
                    name: file.name,
                    expiry: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toLocaleDateString() // Expires in 1 year
                };
                alert(`Certificado ${file.name} cargado correctamente.`);
            }, 1000);
        }
    }

    initData() {
        this.invoices = [
            { id: 'FE-2024-001', client: 'Empresa ABC S.A.S.', nit: '900123456-1', amount: 1250000, date: '2024-12-10', status: 'success', error: null, attempts: 1 },
            { id: 'FE-2024-002', client: 'Comercial XYZ Ltda.', nit: '800234567-2', amount: 850000, date: '2024-12-10', status: 'invalid', error: 'NIT inválido o no coincide con razón social', attempts: 2 },
            { id: 'FE-2024-003', client: 'Distribuidora Norte', nit: '700345678-3', amount: 3400000, date: '2024-12-11', status: 'cancelled', error: 'Anulada por solicitud del cliente', attempts: 1 },
            { id: 'FE-2024-004', client: 'Servicios Tech S.A.', nit: '900456789-4', amount: 2100000, date: '2024-12-11', status: 'pending', error: null, attempts: 0 },
            { id: 'FE-2024-005', client: 'Importadora Sur', nit: '800567890-5', amount: 5600000, date: '2024-12-12', status: 'retry', error: 'Error de conexión con DIAN', attempts: 3 },
            { id: 'FE-2024-006', client: 'Constructora Pazos', nit: '900678901-6', amount: 8900000, date: '2024-12-12', status: 'invalid', error: 'Fecha de factura fuera del rango permitido', attempts: 1 },
            { id: 'FE-2024-007', client: 'Alimentos del Valle', nit: '700789012-7', amount: 1750000, date: '2024-12-13', status: 'success', error: null, attempts: 1 },
            { id: 'FE-2024-008', client: 'Textiles Colombia', nit: '800890123-8', amount: 4200000, date: '2024-12-13', status: 'retry', error: 'Timeout en respuesta de DIAN', attempts: 2 }
        ];
        this.filteredInvoices = [...this.invoices];
        this.calculateStats();
    }

    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(amount);
    }

    calculateStats() {
        this.stats = {
            total: this.invoices.length,
            success: this.invoices.filter(i => i.status === 'success').length,
            invalid: this.invoices.filter(i => i.status === 'invalid').length,
            cancelled: this.invoices.filter(i => i.status === 'cancelled').length,
            pending: this.invoices.filter(i => i.status === 'pending').length,
            retry: this.invoices.filter(i => i.status === 'retry').length
        };
    }

    filterInvoices() {
        let filtered = [...this.invoices];

        if (this.selectedStatus !== 'all') {
            filtered = filtered.filter(inv => inv.status === this.selectedStatus);
        }

        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            filtered = filtered.filter(inv =>
                inv.id.toLowerCase().includes(term) ||
                inv.client.toLowerCase().includes(term) ||
                inv.nit.includes(term)
            );
        }

        this.filteredInvoices = filtered;
        // Note: In a real app we might want stats to reflect the filtered view or the total view. 
        // The original code updated stats based on the *original* list? 
        // Looking at original renderStats: "this.invoices.filter..." -> It used the FULL list for stats.
        this.calculateStats();
    }

    toggleInvoice(id: string) {
        const index = this.selectedInvoices.indexOf(id);
        if (index > -1) {
            this.selectedInvoices.splice(index, 1);
        } else {
            this.selectedInvoices.push(id);
        }
    }

    toggleAll(event: any) {
        if (event.target.checked) {
            this.selectedInvoices = this.filteredInvoices.map(inv => inv.id);
        } else {
            this.selectedInvoices = [];
        }
    }

    retryInvoice(id: string) {
        this.processRetry([id]);
    }

    retryMultiple() {
        this.processRetry([...this.selectedInvoices]);
        this.selectedInvoices = [];
    }

    processRetry(ids: string[]) {
        // Phase 1: Set to pending
        this.invoices = this.invoices.map(inv => {
            if (ids.includes(inv.id)) {
                return { ...inv, status: 'pending', attempts: inv.attempts + 1, error: null };
            }
            return inv;
        });
        this.filterInvoices();

        // Phase 2: Simulate response
        setTimeout(() => {
            this.invoices = this.invoices.map(inv => {
                if (ids.includes(inv.id)) {
                    // Verify if it is still pending (it should be)
                    if (inv.status === 'pending') {
                        const success = Math.random() > 0.3;
                        return {
                            ...inv,
                            status: (success ? 'success' : 'retry') as any, // Cast to any or the specific union type
                            error: success ? null : 'Error al conectar con servidor DIAN'
                        };
                    }
                }
                return inv;
            });
            this.filterInvoices();
        }, 2000);
    }

    get invoicesWithErrors() {
        return this.filteredInvoices.filter(inv => inv.error);
    }

    isRetryable(status: string): boolean {
        return ['retry', 'invalid', 'pending'].includes(status);
    }
}
