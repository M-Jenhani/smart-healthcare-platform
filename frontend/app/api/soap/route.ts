import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    console.log('=== SOAP API Route Called ===');
    const body = await request.json();
    console.log('Request body:', body);
    const { patientId } = body;

    if (!patientId) {
      console.error('Missing patient ID');
      return NextResponse.json({ error: 'Patient ID is required' }, { status: 400 });
    }

    // Create SOAP envelope with correct namespace
    const soapEnvelope = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="medical.records.service">
  <soap:Body>
    <tns:GetMedicalRecord>
      <tns:patient_id>${patientId}</tns:patient_id>
    </tns:GetMedicalRecord>
  </soap:Body>
</soap:Envelope>`;

    // Call SOAP service from server-side (no CORS issues)
    // Use localhost since Next.js is running outside Docker
    const soapUrl = process.env.SOAP_SERVICE_URL || 'http://localhost:8002/';
    console.log('Calling SOAP URL:', soapUrl);
    console.log('SOAP Envelope:', soapEnvelope);
    
    const response = await fetch(soapUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': 'GetMedicalRecord',
      },
      body: soapEnvelope,
    });

    console.log('SOAP Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('SOAP service error:', response.status, errorText);
      return NextResponse.json(
        { error: `SOAP service error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const xmlText = await response.text();
    console.log('SOAP Response XML:', xmlText.substring(0, 500));

    // Parse XML response - extract JSON from SOAP envelope
    // Note: Response uses namespace prefix 'tns:'
    const startTag = '<tns:GetMedicalRecordResult>';
    const endTag = '</tns:GetMedicalRecordResult>';
    const startIndex = xmlText.indexOf(startTag);
    const endIndex = xmlText.indexOf(endTag);
    
    console.log('Parse indices:', { startIndex, endIndex });
    
    if (startIndex !== -1 && endIndex !== -1) {
      const jsonString = xmlText.substring(startIndex + startTag.length, endIndex);
      console.log('Extracted JSON string:', jsonString);
      const jsonResult = JSON.parse(jsonString);
      console.log('Parsed result:', jsonResult);
      return NextResponse.json(jsonResult);
    }

    console.error('Could not find result tags in XML');
    return NextResponse.json({ error: 'Invalid SOAP response', xml: xmlText }, { status: 500 });
  } catch (error: any) {
    console.error('SOAP proxy error:', error);
    console.error('Error stack:', error?.stack);
    return NextResponse.json(
      { error: 'Failed to call SOAP service', details: error?.message },
      { status: 500 }
    );
  }
}
