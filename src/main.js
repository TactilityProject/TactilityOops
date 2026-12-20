import 'bootstrap';
import './scss/app.scss';

window.application = null;

import tactilityLogo from './asset/images/tactility-logo.svg';
import './asset/images/favicon.svg';

NavbarImage.src = tactilityLogo;

const ADDR2LINE_BY_ARCHITECTURE = {
    esp32: 'xtensa-esp32-elf-addr2line',
    esp32s2: 'xtensa-esp32s2-elf-addr2line',
    esp32s3: 'xtensa-esp32s3-elf-addr2line',
    esp32c2: 'riscv32-esp-elf-addr2line',
    esp32c3: 'riscv32-esp-elf-addr2line',
    esp32c5: 'riscv32-esp-elf-addr2line',
    esp32c6: 'riscv32-esp-elf-addr2line',
    esp32h2: 'riscv32-esp-elf-addr2line',
    esp32p4: 'riscv32-esp-elf-addr2line',
    esp32s31: 'riscv32-esp-elf-addr2line',
};

class Report {
    constructor(architecture, version, board, stacktrace) {
        this.architecture = architecture;
        this.version = version;
        this.board = board;
        this.stacktrace = stacktrace;
    }
}

function decodeStackTrace(encodedStacktrace) {
    let stacktrace_text = '';
    let parts_modulus = encodedStacktrace.length % 8
    if (parts_modulus == 0) {
        let part_count = encodedStacktrace.length / 8;
        for (var i = 0; i < part_count; i++) {
            let pc = encodedStacktrace.substring(i * 8, i * 8 + 8);
            stacktrace_text += pc + ' '
        }
    } else {
        console.error("Wrong input");
    }
    return stacktrace_text;
}

function getReportAsText(report) {
    return 'Version: ' + report.version + '\n' +
        'Architecture: ' + report.architecture + '\n' +
        'Board: ' + report.board + '\n' +
        'Stacktrace: ' + report.stacktrace;
}

function isUnshareableVersion(version) {
    let lower = version.toLowerCase();
    return lower.includes('-dev') || lower.includes('-snapshot');
}

function showReport(architecture, version, board, stacktrace) {
    let stacktrace_text = decodeStackTrace(stacktrace);
    let report = new Report(
        architecture,
        version,
        board,
        stacktrace_text
    )

    let report_text = getReportAsText(report);
    
    let addr2line_tool = ADDR2LINE_BY_ARCHITECTURE[architecture];
    if (addr2line_tool == null) {
        console.error('Unknown architecture "' + architecture + '", falling back to RISC-V toolchain');
        addr2line_tool = 'riscv32-esp-elf-addr2line';
    }
    let commandline = addr2line_tool + " -pfiaC -e build/Tactility.elf " + stacktrace_text;
    $('#Commandline').text(commandline);

    $('#ReportBoard').text(board != null && board !== '' ? board : 'Unknown device');
    $('#ReportArchitecture').text(architecture);
    $('#ReportVersion').text(version);
    $('#ReportStacktrace').text(stacktrace_text.trim());

    if (isUnshareableVersion(version)) {
        $('#Share').remove();
        $('#ReportVersion').removeClass('oops-pill-ok').addClass('oops-pill-warn');
        $('#UnshareableNotice').removeClass('d-none');
    }

    let m_part = 'welder.';
    let m_at = '@';
    let m_subject = 'Crash report for Tactility';
    let m_body = report_text.replaceAll('\n', '%0D%0A');
    $('#Share').click(function(){
        location.href='m' + 'ailto:' + 'mail' + m_at + 'byte' + m_part + 'com' + '?subject=' + m_subject + '&body=' + m_body; 
    });

    $('#MainReport').removeClass('d-none');
    $('#MainFallback').remove();
}

function showNoReport() {
    $('#MainFallback').removeClass('d-none');
    $('#MainReport').remove();
}

$(document).ready(function() {
    let url = new URL(window.location.href);
    
    let architecture = url.searchParams.get('a');
    let version = url.searchParams.get('v');
    let board = url.searchParams.get('b');
    let stacktrace = url.searchParams.get('s');
    
    if (architecture != null && version != null && stacktrace != null) {
        showReport(architecture, version, board, stacktrace);
    } else {
        showNoReport();
    }
});
