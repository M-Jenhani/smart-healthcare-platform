import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { patientId, doctorId, diagnosis, treatment } = await request.json();

    if (!patientId || !doctorId || !diagnosis || !treatment) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Create SOAP envelope for AddDiagnosis with correct namespace
    const soapEnvelope = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="medical.records.service">
  <soap:Body>
    <tns:AddDiagnosis>
      <tns:patient_id>${patientId}</tns:patient_id>
      <tns:doctor_id>${doctorId}</tns:doctor_id>
      <tns:diagnosis>${diagnosis}</tns:diagnosis>
      <tns:treatment>${treatment}</tns:treatment>
    </tns:AddDiagnosis>
  </soap:Body>
</soap:Envelope>`;

    // Call SOAP service from server-side
    const soapUrl = process.env.SOAP_SERVICE_URL || 'http://localhost:8002/';
    const response = await fetch(soapUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': 'AddDiagnosis',
      },
      body: soapEnvelope,
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `SOAP service error: ${response.status}` },
        { status: response.status }
      );
    }

    const xmlText = await response.text();

    // Parse XML response - uses namespace prefix 'tns:'
    const startTag = '<tns:AddDiagnosisResult>';
    const endTag = '</tns:AddDiagnosisResult>';
    const startIndex = xmlText.indexOf(startTag);
    const endIndex = xmlText.indexOf(endTag);
    
    if (startIndex !== -1 && endIndex !== -1) {
      const jsonString = xmlText.substring(startIndex + startTag.length, endIndex);
      const jsonResult = JSON.parse(jsonString);
      return NextResponse.json(jsonResult);
    }

    return NextResponse.json({ error: 'Invalid SOAP response' }, { status: 500 });
  } catch (error) {
    console.error('SOAP add diagnosis error:', error);
    return NextResponse.json(
      { error: 'Failed to add diagnosis via SOAP service' },
      { status: 500 }
    );
  }
}
