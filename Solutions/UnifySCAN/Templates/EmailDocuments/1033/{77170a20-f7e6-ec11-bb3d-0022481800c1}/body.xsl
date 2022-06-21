<?xml version="1.0" ?><xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0"><xsl:output method="text" indent="no"/><xsl:template match="/data"><![CDATA[<div data-wrapper="true" style="font-size:9pt;font-family:'Segoe UI','Helvetica Neue',sans-serif;"><div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div style="font-family:'Segoe UI','Helvetica Neue',sans-serif; font-size:9pt">
<div>A referral you approved has been rejected by a Coordinator:<br>
SCAN Team:&nbsp;]]><xsl:choose><xsl:when test="incident/hs_team/@name"><xsl:value-of select="incident/hs_team/@name" /></xsl:when><xsl:otherwise></xsl:otherwise></xsl:choose><![CDATA[<br>
Case Title:&nbsp;]]><xsl:choose><xsl:when test="incident/title"><xsl:value-of select="incident/title" /></xsl:when><xsl:otherwise></xsl:otherwise></xsl:choose><![CDATA[<br>
Referring Agency:&nbsp;]]><xsl:choose><xsl:when test="incident/hs_referringagency/@name"><xsl:value-of select="incident/hs_referringagency/@name" /></xsl:when><xsl:otherwise></xsl:otherwise></xsl:choose><![CDATA[<br>
Rejection Reason:</div>

<div>]]><xsl:choose><xsl:when test="incident/hs_caseacceptancedetails"><xsl:value-of select="incident/hs_caseacceptancedetails" /></xsl:when><xsl:otherwise></xsl:otherwise></xsl:choose><![CDATA[</div>

<div>&nbsp;</div>

<div>DISCLAIMER: The information contained in the above e-mail message or messages (which includes any attachments) is confidential and may be legally privileged. It is intended only for the use of the person or entity to which it is addressed. If you are not the addressee any form of disclosure, copying, modification, distribution or any action taken or omitted in reliance on the information is unauthorised. Opinions contained in the message(s) do not necessarily reflect the opinions of the Queensland Government and its authorities. If you received this communication in error, please notify the sender immediately and delete it from your computer system network.&nbsp;</div>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</div></div>]]></xsl:template></xsl:stylesheet>