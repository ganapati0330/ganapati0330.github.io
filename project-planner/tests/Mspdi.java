// 独立ライブラリ MPXJ で、書き出した XML を読み、Microsoft Project の計算を再現した MicrosoftScheduler と日程を比べる
import java.io.*;import java.util.*;import java.time.*;import org.mpxj.*;import org.mpxj.reader.*;import org.mpxj.cpm.*;
public class Mspdi {
  public static void main(String[] a) throws Exception {
    int n=0,ng=0,skip=0,files=0,sl=0; File[] fs=new File(a[0]).listFiles((d,x)->x.endsWith(".xml")); Arrays.sort(fs);
    for (File f: fs) {
      ProjectFile p=new UniversalProjectReader().read(f); if(p==null){System.out.println("NG 読めない "+f);ng++;continue;} files++;
      Map<Integer,Object[]> old=new HashMap<>(); for(Task t:p.getTasks()) if(t.getUniqueID()!=0) old.put(t.getUniqueID(),new Object[]{t.getStart(),t.getFinish(),t.getCritical()});
      LocalDateTime s=p.getProjectProperties().getStartDate();
      try { new MicrosoftScheduler().schedule(p,s); } catch(Exception e){ skip++; System.out.println("計算できない "+f.getName()+" "+e); continue; }
      int bad=0; for(Task t:p.getTasks()){ Object[] o=old.get(t.getUniqueID()); if(o==null)continue; n++; boolean q=o[0].equals(t.getStart())&&o[1].equals(t.getFinish()); if(!q){ng++; if(bad++<3) System.out.println("NG "+f.getName()+" #"+t.getID()+" "+t.getName()+" dur="+t.getDuration()+" "+t.getConstraintType()+" "+t.getConstraintDate()+" pred="+t.getPredecessors()+"\n   こちら "+o[0]+" → "+o[1]+"\n   MPXJ   "+t.getStart()+" → "+t.getFinish());}
        if(q&&!t.getSummary()){ if(!Objects.equals(o[2],t.getCritical())) {sl++; if(sl<4)System.out.println("  クリティカルの差 "+f.getName()+" #"+t.getID()+" "+o[2]+" / "+t.getCritical()+" slack "+t.getTotalSlack());} } }
    }
    System.out.println(files+"本 "+n+"タスク 日程の不一致 "+ng+" クリティカルの不一致 "+sl+" 計算不可 "+skip); System.exit(ng>0?1:0);
  }
}
